// The panel.xml keys of the unit's settings parser: path, kind, allowed values, limits and default, read from the calls
// of its parse method with the TypeScript compiler API.
//
// Forms it knows (the path is a string literal; a value is a literal, an enum member or a constant, also an imported one):
//   reader.getBoolean("Path", true | false)
//   reader.getChoice("Path", CHOICES, default)          CHOICES: a constant with an array of values
//   reader.getString("Path", default)
//   this.getName("Path", default)                       letters, digits and _
//   this.getNumber("Path", min, max, default[, whole])
//   this.getFullFuel("Path")                            a whole number up to a constant, or no key for none
//   this.getHeadingSimVar("Path")                       true, false or the name of a SimVar
//   reader.getText("Path") !== undefined                whether a key is there, for a problem line; also with the path
//                                                       `Some.Path.${key}` in a loop over a constant with an array
// `reader` is the constant of the parse method with the reader of the element. A path of getText must be a key that a
// getter reads too. What the getters accept is their code, which this module does not evaluate: `config.held` has the hash
// of each, and a changed one stops. Any other call of the reader or of the parser itself, another use of the reader or of
// the document, a value put in place of what a getter returns, and a key read twice stop the extraction.
import {pathInInstrument, xmlElements} from "../../../shared/generator/developer/xmlPaths.mjs";

const NAME_CHARACTERS = "/^[A-Za-z0-9_]+$/";

/**
 * @param {import("./project.mjs").Project} project
 * @param {string} sample The content of the sample panel.xml
 * @param {{file: string, class: string, method: string, readerClass: string, readerFile: string, sampleFile: string,
 * held: Record<string, Record<string, string>>}} config `held`: the hashes of the getters by their class
 * @returns {{path: string, kind: string, values: string[], default: string, inSample: boolean, trueSimVar?: string,
 * min?: number, max?: number, whole?: boolean}[]} In the order of the sample (inSampleOrder). `inSample` says whether the
 * sample configuration has the element; a key that only a comment of the sample shows is not in it.
 */
export function extractPanelKeys(project, sample, config) {
    const {ts, at, value} = project;
    const file = project.file(config.file);
    const parser = file.statements.find(s => ts.isClassDeclaration(s) && s.name?.text === config.class);
    const methods = new Map((parser?.members ?? []).filter(ts.isMethodDeclaration).map(m => [m.name.getText(), m]));
    const parse = methods.get(config.method);
    if (parse === undefined) throw new Error(`${config.file}: no method ${config.class}.${config.method} found`);

    for (const [name, getters] of Object.entries(config.held)) {
        const own = name === config.class ? config.file : config.readerFile;
        for (const [getter, hash] of Object.entries(getters)) project.hold(own, name, getter, hash);
    }

    const typed = (node, type, what) => {
        const result = value(node);
        if (result.type !== type) throw new Error(`${at(node)}: ${what} is no ${type}`);
        return result.text;
    };
    const number = (node, what) => Number(typed(node, "number", what));
    const descendants = (root, test) => {
        const found = [];
        const visit = node => {
            if (test(node)) found.push(node);
            node.forEachChild(visit);
        };
        visit(root);
        return found;
    };

    /** The first node of its kind in a getter, whose code `config.held` holds */
    const foundIn = (method, test) => descendants(methods.get(method), test)[0];
    const namePattern = (call) => {
        const pattern = project.declaration(file, "NAME_PATTERN");
        if (pattern?.getText() !== NAME_CHARACTERS) {
            throw new Error(`${at(call)}: NAME_PATTERN is ${pattern?.getText()}, and the list says that a name has letters, digits and _ (${NAME_CHARACTERS})`);
        }
    };

    // The keys

    const pathOf = (node) => {
        if (ts.isStringLiteral(node)) return node.text;
        throw new Error(`${at(node)}: the key ${node.getText()} is no string literal`);
    };
    const describe = (method, call) => {
        const args = call.arguments;
        const path = pathOf(args[0]);
        switch (method) {
            case "getBoolean":
                return {path, kind: "boolean", values: ["true", "false"], default: typed(args[1], "boolean", `the default of ${path}`)};
            case "getString":
                return {path, kind: "string", values: [], default: typed(args[1], "string", `the default of ${path}`)};
            case "getNonEmptyString":
                // An empty element is a mistake, which gives the default
                return {path, kind: "string", values: [], default: typed(args[2], "string", `the default of ${path}`)};
            case "getChoice": {
                let list = ts.isIdentifier(args[1]) ? project.declaration(file, args[1].text) : null;
                if (list !== null && ts.isAsExpression(list)) list = list.expression;
                if (list === null || !ts.isArrayLiteralExpression(list)) {
                    throw new Error(`${at(call)}: the choices ${args[1].getText()} are no constant with an array`);
                }
                const values = list.elements.map(element => value(element).text);
                const dflt = value(args[2]).text;
                if (!values.includes(dflt)) {
                    throw new Error(`${at(call)}: the default ${dflt} of ${path} is not one of its values ${values.join(", ")}`);
                }
                return {path, kind: "choice", values, default: dflt};
            }
            case "getName":
                namePattern(call);
                return {path, kind: "name", values: [], default: typed(args[1], "string", `the default of ${path}`)};
            case "getNumber": {
                const min = number(args[1], `the minimum of ${path}`);
                const max = number(args[2], `the maximum of ${path}`);
                const dflt = typed(args[3], "number", `the default of ${path}`);
                if (!(min <= Number(dflt) && Number(dflt) <= max)) {
                    throw new Error(`${at(call)}: the default ${dflt} of ${path} is not from ${min} to ${max}`);
                }
                const whole = args[4] !== undefined && typed(args[4], "boolean", `the whole number flag of ${path}`) === "true";
                return {path, kind: "number", values: [], default: dflt, min, max, ...(whole ? {whole} : {})};
            }
            case "getFullFuel":
                // The text is digits alone, so that nothing is below 0. Without the key the parser returns null
                return {path, kind: "number", values: [], default: "", min: 0, max: number(foundIn(method, node => ts.isBinaryExpression(node) && node.left.getText() === "value").right, "the maximum"), whole: true};
            case "getHeadingSimVar":
                // Without the key the parser reports no heading input
                return {path, kind: "boolean-or-simvar", values: ["true", "false", "a SimVar name"], default: "false", trueSimVar: typed(foundIn(method, ts.isCaseClause).statements[0].expression, "string", "the SimVar that true stands for")};
        }
        throw new Error(`${at(call)}: ${call.expression.getText()} is no getter this extraction knows`);
    };

    /** The paths of a getText that only asks whether a key is there. */
    const askedPaths = (call) => {
        const [argument] = call.arguments;
        const around = call.parent;
        if (ts.isBinaryExpression(around) && around.getText() === `${call.getText()} !== undefined`) {
            if (ts.isStringLiteral(argument)) return [argument.text];
            if (ts.isTemplateExpression(argument) && ts.isIdentifier(argument.templateSpans[0].expression)) {
                const [span] = argument.templateSpans;
                let loop = call.parent;
                while (loop !== undefined && !(ts.isForOfStatement(loop) && ts.isVariableDeclarationList(loop.initializer)
                    && loop.initializer.declarations[0].name.getText() === span.expression.text)) loop = loop.parent;
                const list = loop !== undefined && ts.isIdentifier(loop.expression) ? project.declaration(file, loop.expression.text) : null;
                if (list !== null && ts.isArrayLiteralExpression(list)) {
                    return list.elements.map(element => `${argument.head.text}${typed(element, "string", "the key")}${span.literal.text}`);
                }
            }
        }
        throw new Error(`${at(call)}: ${call.getText()} reads a key in a form this extraction does not know (getText only asks whether a key is there: \`!== undefined\`)`);
    };

    const keys = [];
    const asked = [];
    const visit = node => {
        if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression)) {
            const target = node.expression.expression;
            const method = node.expression.name.text;
            const isReader = target.getText() === "reader";
            if (isReader && method === "getText") {
                asked.push(...askedPaths(node).map(path => ({path, node})));
            } else if (isReader || target.kind === ts.SyntaxKind.ThisKeyword) {
                let used = node;
                while (ts.isParenthesizedExpression(used.parent) || ts.isPropertyAccessExpression(used.parent) && used.parent.name.text === "trim"
                    || ts.isCallExpression(used.parent) && used.parent.expression === used) used = used.parent;
                if ([ts.isBinaryExpression, ts.isPrefixUnaryExpression, ts.isConditionalExpression, ts.isPropertyAccessExpression].some(is => is(used.parent))) {
                    throw new Error(`${at(node)}: ${used.parent.getText()} makes another value of the key, so its default is not known`);
                }
                keys.push(describe(method, node));
            }
        }
        node.forEachChild(visit);
    };
    visit(parse.body);

    // Nothing else may read a key: neither the parse method in another way nor the rest of the parser
    const isReaderClass = (node) => node !== undefined && ts.isNewExpression(node) && node.expression.getText() === config.readerClass;
    const documentName = parse.parameters[0]?.name.getText();
    for (const node of descendants(parse.body, ts.isIdentifier)) {
        const parent = node.parent;
        const isMemberName = ts.isPropertyAccessExpression(parent) && parent.name === node;
        const unknown = () => new Error(`${at(node)}: ${node.text} is used in a form this extraction does not know: ${parent.getText().split("\n")[0]}`);
        if (node.text === "reader") {
            const fine = isMemberName ? parent.expression.kind === ts.SyntaxKind.ThisKeyword && ts.isBinaryExpression(parent.parent) && parent.parent.left === parent
                : ts.isVariableDeclaration(parent) ? isReaderClass(parent.initializer)
                    : ts.isPropertyAccessExpression(parent) ? parent.name.text === "problems" || ts.isCallExpression(parent.parent) && parent.parent.expression === parent
                        : ts.isBinaryExpression(parent) && parent.getText() === "this.reader = reader";
            if (!fine) throw unknown();
        } else if (node.text === documentName && !isMemberName) {
            if (!isReaderClass(parent)) throw unknown();
        }
    }
    for (const member of parser.members) {
        if (member === parse) continue;
        if (Object.hasOwn(config.held[config.class], member.name?.getText() ?? "")) continue;
        for (const call of descendants(member, ts.isCallExpression)) {
            if (/(^|\.)reader\.get\w+$/.test(call.expression.getText())) throw new Error(`${at(call)}: ${call.getText()} reads a key outside ${config.method}`);
        }
    }

    const known = new Set();
    for (const {path} of keys) {
        if (known.has(path)) throw new Error(`${config.file}: the key ${path} is read twice`);
        known.add(path);
    }
    if (keys.length === 0) throw new Error(`${config.file}: no panel.xml keys found`);
    for (const {path, node} of asked) {
        if (!known.has(path)) throw new Error(`${at(node)}: the parser asks for ${path}, but no getter reads this key`);
    }

    // The sample shows keys: each must be one the parser reads, or the sample or the parser is out of date
    const inSample = new Set();
    for (const element of xmlElements(sample)) {
        const path = pathInInstrument(element.path)?.join(".");
        if (path === undefined || !element.leaf || path === "Name") continue;
        if (!known.has(path)) {
            throw new Error(`${config.sampleFile}:${element.line}: ${path} is shown in the sample, but the parser reads no such key`);
        }
        inSample.add(path);
    }
    // The comments of the sample show keys too, without the elements around them, and the page shows them
    const elements = new Set(keys.flatMap(key => key.path.split(".")));
    for (const [comment] of sample.matchAll(/<!--[\s\S]*?-->/g)) {
        const misnamed = [...comment.matchAll(/<(\w+)>[^<]*<\/\1>/g)].find(m => !elements.has(m[1]));
        if (misnamed !== undefined) throw new Error(`${config.sampleFile}: a comment shows ${misnamed[0]}, but the parser reads no such key`);
    }
    return inSampleOrder(keys.map(key => ({...key, inSample: inSample.has(key.path)})), [...inSample]);
}

/**
 * The keys in the order an aircraft developer meets them in the sample; the parser reads some ahead of the rest because
 * others depend on them. A key the sample does not have follows the last key with the same parent, or stands at the end
 * when there is none; several of them keep the order of the parser.
 */
function inSampleOrder(keys, samplePaths) {
    const parentOf = (path) => path.split(".").slice(0, -1).join(".");
    const ordered = samplePaths.map(path => keys.find(key => key.path === path));
    for (const key of keys.filter(k => !k.inSample)) {
        const sibling = ordered.findLastIndex(other => parentOf(other.path) === parentOf(key.path));
        ordered.splice(sibling < 0 ? ordered.length : sibling + 1, 0, key);
    }
    return ordered;
}

/**
 * Stops when a file other than the parser and the reader itself reads the configuration: its keys would be missing.
 * @param {import("./project.mjs").Project} project
 * @param {import("typescript/ast").SourceFile[]} files The files the unit reaches
 * @param {{file: string, readerClass: string, readerFile: string, document: string}} config `document`: the name the code
 * gives the document of panel.xml
 */
export function checkNoOtherReader(project, files, {file, readerClass, readerFile, document}) {
    const {ts, at} = project;
    for (const own of files) {
        if (own.fileName === file || own.fileName === readerFile) continue;
        const visit = node => {
            // The document may be handed on to a function, under its name
            const isHandedOn = () => {
                const used = ts.isPropertyAccessExpression(node.parent) && node.parent.name === node ? node.parent : node;
                return ts.isParameterDeclaration(used.parent) || used.parent.arguments?.includes(used);
            };
            if (ts.isIdentifier(node) && ([readerClass, "getElementsByTagName", "instrumentXmlConfig"].includes(node.text) || node.text === document && !isHandedOn())) {
                throw new Error(`${at(node)}: ${node.getText()} is used outside ${file}, where it could read a key of panel.xml that the list does not have`);
            }
            node.forEachChild(visit);
        };
        visit(own);
    }
}
