// The panel.xml keys of kln90b's settings parser (KLN90BPlaneSettings.ts): path, kind, allowed values and default, read
// from the calls of parsePlaneSettings with the TypeScript compiler API.
//
// Forms it knows (each call takes the element `instrumentsTag` and a dotted path as a string literal):
//   this.getBoolean(tag, "Path", true | false)
//   this.getChoice(tag, "Path", CHOICES, default)   CHOICES: a module constant, an array of numbers or enum members
//   this.getString(tag, "Path", "literal")
//   this.getHeadingSimVar(tag, "Path")              true, false or the name of a SimVar
//   this.getOption(tag, "Path", default)            until release 2.2.0; the type comes from the default
// Any other call of a getter, any getText or getElementsByTagName in parsePlaneSettings, another method called with the
// element, a path that is no literal, or a default in another form stops the extraction.
import {loadTypeScript} from "./typescript.mjs";
import {pathInInstrument, xmlElements} from "../../../shared/generator/developer/xmlPaths.mjs";

/**
 * Keys the parser reads that no page documents (maintainer, 2026-12-14). They are left out by name, so that any other
 * key still stops the extraction when its form is unknown, and still appears in the list when it is known. The debug
 * mode is no key at the pin (the parser sets it to false), and is listed so that it stays out if it becomes one.
 */
export const EXCLUDED_PANEL_KEYS = ["TakeHomeMode", "DebugMode"];

/** Keys the exclusion list may name although the parser does not read them (yet): the debug mode is no key at the pin. */
export const FUTURE_EXCLUDED_PANEL_KEYS = ["DebugMode"];

const GETTERS = ["getBoolean", "getChoice", "getString", "getHeadingSimVar", "getOption"];
const PARSE_METHOD = "parsePlaneSettings";
const PARSER_CLASS = "KLN90BPlaneSettingsParser";
const HEADING_CONSTANT = "DEFAULT_HEADING_SIMVAR";

/**
 * @param {string} text The content of KLN90BPlaneSettings.ts
 * @param {string} sample The content of cfg/panel.xml
 * @param {string} [where] Named in the error messages
 * @returns {{path: string, kind: string, values: string[], default: string, inSample: boolean, trueSimVar?: string}[]}
 * In source order. `inSample` says whether the sample configuration shows the key.
 */
export function extractPanelKeys(text, sample, where = "KLN90BPlaneSettings.ts") {
    const ts = loadTypeScript();
    const file = ts.createSourceFile(where, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
    const here = node => `${where}:${file.getLineAndCharacterOfPosition(node.getStart(file)).line + 1}`;

    const enums = new Map();     // name -> Map(member -> value text)
    const constants = new Map(); // name -> initializer node
    for (const statement of file.statements) {
        if (ts.isEnumDeclaration(statement)) {
            const members = new Map();
            for (const member of statement.members) {
                if (member.initializer === undefined || !(ts.isStringLiteral(member.initializer) || ts.isNumericLiteral(member.initializer))) {
                    throw new Error(`${here(member)}: the enum member ${statement.name.text}.${member.name.getText(file)} has no literal value`);
                }
                members.set(member.name.getText(file), member.initializer.text);
            }
            enums.set(statement.name.text, members);
        } else if (ts.isVariableStatement(statement)) {
            for (const declaration of statement.declarationList.declarations) {
                if (ts.isIdentifier(declaration.name) && declaration.initializer !== undefined) {
                    constants.set(declaration.name.text, declaration.initializer);
                }
            }
        }
    }

    const literalOf = node => {
        // A value as the source writes it: a literal or Enum.MEMBER
        if (ts.isStringLiteral(node) || ts.isNumericLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
            return node.text;
        }
        if (node.kind === ts.SyntaxKind.TrueKeyword) return "true";
        if (node.kind === ts.SyntaxKind.FalseKeyword) return "false";
        if (ts.isPropertyAccessExpression(node) && ts.isIdentifier(node.expression)) {
            const value = enums.get(node.expression.text)?.get(node.name.text);
            if (value !== undefined) return value;
        }
        throw new Error(`${here(node)}: the value ${node.getText(file)} is in a form this extraction does not know (a literal or an enum member of this file)`);
    };

    const stringKey = (node, call) => {
        if (ts.isStringLiteral(node)) return node.text;
        throw new Error(`${here(call)}: the key ${node.getText(file)} is no string literal`);
    };

    const choicesOf = (node, call) => {
        if (!ts.isIdentifier(node) || !constants.has(node.text)) {
            throw new Error(`${here(call)}: the choices ${node.getText(file)} are no module constant of this file`);
        }
        let list = constants.get(node.text);
        if (ts.isAsExpression(list)) list = list.expression;
        if (!ts.isArrayLiteralExpression(list)) {
            throw new Error(`${here(call)}: the choices ${node.text} are no array literal`);
        }
        return list.elements.map(literalOf);
    };

    const keys = [];
    let parseMethod = null;
    const visitClass = node => {
        if (ts.isClassDeclaration(node) && node.name?.text === PARSER_CLASS) {
            for (const member of node.members) {
                if (ts.isMethodDeclaration(member) && member.name.getText(file) === PARSE_METHOD) parseMethod = member;
            }
        }
        ts.forEachChild(node, visitClass);
    };
    visitClass(file);
    if (parseMethod === null) {
        throw new Error(`${where}: no method ${PARSER_CLASS}.${PARSE_METHOD} found`);
    }

    const visit = node => {
        if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression)) {
            const method = node.expression.name.text;
            const isKeyGetter = node.expression.expression.kind === ts.SyntaxKind.ThisKeyword
                && node.arguments.length > 0 && ts.isIdentifier(node.arguments[0]) && node.arguments[0].text === "instrumentsTag";
            if (!isKeyGetter && (GETTERS.includes(method) || method === "getText" || method === "getElementsByTagName")) {
                throw new Error(`${here(node)}: ${node.expression.getText(file)} reads a key in a form this extraction does not know (a key getter is called as this.<getter>(instrumentsTag, "Path", ...))`);
            }
            if (isKeyGetter) {
                if (!GETTERS.includes(method)) {
                    throw new Error(`${here(node)}: this.${method} takes the element like the key getters do, but is not one this extraction knows (${GETTERS.join(", ")})`);
                }
                const args = node.arguments;
                const path = stringKey(args[1], node);
                const expectArgs = {getBoolean: 3, getChoice: 4, getString: 3, getHeadingSimVar: 2, getOption: 3}[method];
                if (args.length !== expectArgs) {
                    throw new Error(`${here(node)}: this.${method} is called with ${args.length} arguments, ${expectArgs} expected`);
                }
                keys.push(describeKey(method, path, args, node));
            }
        }
        ts.forEachChild(node, visit);
    };

    const describeKey = (method, path, args, call) => {
        switch (method) {
            case "getBoolean":
                if (args[2].kind !== ts.SyntaxKind.TrueKeyword && args[2].kind !== ts.SyntaxKind.FalseKeyword) {
                    throw new Error(`${here(call)}: the default of ${path} is no boolean literal`);
                }
                return {path, kind: "boolean", values: ["true", "false"], default: literalOf(args[2])};
            case "getString":
                if (!ts.isStringLiteral(args[2])) {
                    throw new Error(`${here(call)}: the default of ${path} is no string literal`);
                }
                return {path, kind: "string", values: [], default: args[2].text};
            case "getChoice": {
                const values = choicesOf(args[2], call);
                const dflt = literalOf(args[3]);
                if (!values.includes(dflt)) {
                    throw new Error(`${here(call)}: the default ${dflt} of ${path} is not one of its values ${values.join(", ")}`);
                }
                return {path, kind: "choice", values, default: dflt};
            }
            case "getHeadingSimVar": {
                const simVar = constants.get(HEADING_CONSTANT);
                if (simVar === undefined || !ts.isStringLiteral(simVar)) {
                    throw new Error(`${here(call)}: ${HEADING_CONSTANT}, the SimVar that true stands for, is not a string constant of this file`);
                }
                // Without the key the parser reports no heading input
                return {path, kind: "boolean-or-simvar", values: ["true", "false", "a SimVar name"], default: "false", trueSimVar: simVar.text};
            }
            default: { // getOption: the type of the default is the type of the key
                const node = args[2];
                if (node.kind === ts.SyntaxKind.TrueKeyword || node.kind === ts.SyntaxKind.FalseKeyword) {
                    return {path, kind: "boolean", values: ["true", "false"], default: literalOf(node)};
                }
                if (ts.isNumericLiteral(node)) {
                    return {path, kind: "number", values: [], default: node.text};
                }
                if (ts.isStringLiteral(node)) {
                    return {path, kind: "string", values: [], default: node.text};
                }
                if (ts.isPropertyAccessExpression(node) && ts.isIdentifier(node.expression) && enums.has(node.expression.text)) {
                    return {path, kind: "choice", values: [...enums.get(node.expression.text).values()], default: literalOf(node)};
                }
                throw new Error(`${here(call)}: the default of ${path} is in a form this extraction does not know`);
            }
        }
    };
    visit(parseMethod);

    const seen = new Set();
    for (const key of keys) {
        if (seen.has(key.path)) throw new Error(`${where}: the key ${key.path} is read twice`);
        seen.add(key.path);
    }
    for (const excluded of EXCLUDED_PANEL_KEYS) {
        if (!FUTURE_EXCLUDED_PANEL_KEYS.includes(excluded) && !seen.has(excluded)) {
            throw new Error(`${where}: the exclusion list names ${excluded}, which the parser does not read. Remove the entry`);
        }
    }
    const kept = keys.filter(key => !EXCLUDED_PANEL_KEYS.includes(key.path));
    if (kept.length === 0) {
        throw new Error(`${where}: no panel.xml keys found`);
    }

    // The sample shows keys: each must be one the parser reads (or one that is left out), or the sample or the parser is out of date
    const known = new Set(keys.map(key => key.path));
    const inSample = new Set();
    for (const element of xmlElements(sample)) {
        const path = pathInInstrument(element.path);
        if (path === null || !element.leaf) continue;
        const dotted = path.join(".");
        if (dotted === "Name") continue;
        if (!known.has(dotted)) {
            throw new Error(`cfg/panel.xml line ${element.line}: ${dotted} is shown in the sample, but the parser reads no such key`);
        }
        inSample.add(dotted);
    }
    return kept.map(key => ({...key, inSample: inSample.has(key.path)}));
}
