// The unit's source as a set of parsed files: which files the unit reaches from its entry point, and what a constant or
// an enum stands for, wherever it is declared.
//
// The core is shared by several units, and a unit uses only a part of it. A file counts as the unit's when a chain of
// imports leads to it from the entry point. That errs toward too many files: an import used only for types is followed
// too, although the compiler erases it, and a file is taken whole.
import {createHash} from "node:crypto";
import {posix} from "node:path";
import {loadTypeScript} from "./typescript.mjs";

/**
 * @param {import("./source.mjs").Source} source
 * @param {Record<string, string>} [aliases] The path aliases of the unit's imports, prefix to folder (`"@core/": "core/src/"`)
 */
export function createProject(source, aliases = {}) {
    const ts = loadTypeScript();
    const parsed = new Map();

    const text = (path) => {
        const bytes = source.bytes(path);
        if (bytes === null) throw new Error(`${path} does not exist in ${source.description}`);
        return bytes.toString("utf8");
    };

    const file = (path) => {
        if (!parsed.has(path)) {
            const kind = path.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
            const result = ts.createSourceFile(path, text(path), ts.ScriptTarget.Latest, true, kind);
            // The parser repairs what it cannot read, and a repaired file may lack a site
            const [error] = result.parseDiagnostics ?? [];
            if (error !== undefined) {
                const line = result.getLineAndCharacterOfPosition(error.start).line + 1;
                throw new Error(`${path}:${line}: does not parse: ${ts.flattenDiagnosticMessageText(error.messageText, " ")}`);
            }
            parsed.set(path, result);
        }
        return parsed.get(path);
    };

    /** The file and line of a node, for the messages. */
    const at = (node) => {
        const own = node.getSourceFile();
        return `${own.fileName}:${own.getLineAndCharacterOfPosition(node.getStart(own)).line + 1}`;
    };

    /** The path an import leads to, or null for a package and for a file that is no code. */
    const resolve = (specifier) => {
        const name = specifier.text;
        const alias = Object.keys(aliases).find(prefix => name.startsWith(prefix));
        let base;
        if (alias !== undefined) {
            base = aliases[alias] + name.slice(alias.length);
        } else if (name.startsWith(".")) {
            base = posix.join(posix.dirname(specifier.getSourceFile().fileName), name);
        } else {
            return null;
        }
        const found = [base, `${base}.ts`, `${base}.tsx`, `${base}/index.ts`]
            .find(path => /\.tsx?$/.test(path) && source.bytes(path) !== null);
        if (found !== undefined) return found;
        if (source.bytes(base) !== null && !/\.[cm]?jsx?$/.test(base)) return null; // a style sheet, data
        throw new Error(`${at(specifier)}: the import "${name}" leads to no file of the source`);
    };

    /** The files that run when `entry` does, sorted by path. */
    const reach = (entry) => {
        const reached = new Set([entry]);
        for (const path of reached) { // grows while it is walked
            const visit = node => {
                let specifier;
                if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier !== undefined) {
                    specifier = node.moduleSpecifier;
                } else if (ts.isCallExpression(node) && (node.expression.kind === ts.SyntaxKind.ImportKeyword
                    || ts.isIdentifier(node.expression) && node.expression.text === "require")) {
                    throw new Error(`${at(node)}: ${node.getText()} loads a file in a form this extraction does not know`);
                }
                const target = specifier === undefined ? null : resolve(specifier);
                if (target !== null) reached.add(target);
                ts.forEachChild(node, visit);
            };
            visit(file(path));
        }
        return [...reached].sort().map(file);
    };

    /**
     * What a name of the module level of `own` is declared as, there or in the file it is imported from: the initializer
     * of a constant, the declaration of an enum or a function, or null.
     */
    const declaration = (own, name) => {
        for (const statement of own.statements) {
            if ((ts.isEnumDeclaration(statement) || ts.isFunctionDeclaration(statement)) && statement.name?.text === name) {
                return statement;
            }
            if (ts.isVariableStatement(statement) && statement.declarationList.flags & ts.NodeFlags.Const) {
                for (const one of statement.declarationList.declarations) {
                    if (ts.isIdentifier(one.name) && one.name.text === name) return one.initializer ?? null;
                }
            }
            if (ts.isImportDeclaration(statement)) {
                const bindings = statement.importClause?.namedBindings;
                if (bindings === undefined || !ts.isNamedImports(bindings)) continue;
                const element = bindings.elements.find(e => e.name.text === name);
                if (element === undefined) continue;
                const target = resolve(statement.moduleSpecifier);
                return target === null ? null : declaration(file(target), (element.propertyName ?? element.name).text);
            }
        }
        return null;
    };

    /**
     * The value of an expression as a text: a literal, an enum member, or a constant of the module level that is one.
     * @returns {{type: "string" | "number" | "boolean", text: string}}
     */
    const value = (node) => {
        if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return {type: "string", text: node.text};
        if (ts.isNumericLiteral(node)) return {type: "number", text: node.text};
        if (ts.isPrefixUnaryExpression(node) && node.operator === ts.SyntaxKind.MinusToken && ts.isNumericLiteral(node.operand)) {
            return {type: "number", text: `-${node.operand.text}`};
        }
        if (node.kind === ts.SyntaxKind.TrueKeyword) return {type: "boolean", text: "true"};
        if (node.kind === ts.SyntaxKind.FalseKeyword) return {type: "boolean", text: "false"};
        if (ts.isIdentifier(node)) {
            const declared = declaration(node.getSourceFile(), node.text);
            if (declared !== null && ts.isExpression(declared)) return value(declared);
        }
        if (ts.isPropertyAccessExpression(node) && ts.isIdentifier(node.expression)) {
            const declared = declaration(node.getSourceFile(), node.expression.text);
            if (declared !== null && ts.isEnumDeclaration(declared)) {
                const member = declared.members.find(m => m.name.getText() === node.name.text);
                if (member?.initializer !== undefined) return value(member.initializer);
                if (member !== undefined) throw new Error(`${at(member)}: the enum member ${node.getText()} has no literal value`);
            }
        }
        throw new Error(`${at(node)}: the value ${node.getText()} is in a form this extraction does not know (a literal, an enum member or a constant of a module)`);
    };

    const tokens = (node) => ts.isJSDoc(node) ? [] : node.getChildCount() === 0 ? [node.getText()] : node.getChildren().flatMap(tokens);
    /**
     * Stops when a method is no longer the code an extraction was written for: the lists say what it does without
     * evaluating it. `hash` stands for its code without comments and white space.
     */
    const hold = (path, className, name, hash) => {
        const owner = file(path).statements.find(s => ts.isClassDeclaration(s) && s.name?.text === className);
        const method = owner?.members.find(m => ts.isMethodDeclaration(m) && m.name.getText() === name);
        if (method === undefined) throw new Error(`${path}: no method ${className}.${name} found`);
        const found = createHash("sha256").update(tokens(method).join(" ")).digest("hex").slice(0, 12);
        if (found !== hash) {
            throw new Error(`${at(method)}: ${name} has changed, so the lists may no longer say what it does. Read it, correct the extraction if needed, and enter its new hash ${found} in place of ${hash}`);
        }
    };

    return {ts, text, file, at, reach, declaration, value, hold};
}

/** @typedef {ReturnType<typeof createProject>} Project */
