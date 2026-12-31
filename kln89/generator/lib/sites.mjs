// The places where the unit writes and reads SimVars, LVars and K events, found with the TypeScript compiler API in the
// files the unit reaches (project.mjs). Comments are not code and are never seen.
//
// Forms it knows:
//   SimVar.SetSimVarValue(name, type, value)           a write with no port
//   SimVar.GetSimVarValue(name, type)                  a read with no port
//   <port>.write(name, type, value)                    a write through a port
//   <port>.read(name, type)                            a read through a port
//   <function>(name, type, ...)                        a read, a write or both with no port, whichever the function does with
//                                                      its first two parameters (`config.nameFunctions`)
// <port> is <ports>.<port>, <ports>.gps(<ports>.<port>) (a GPS SimVar, which Output.WriteGPSSimVars gates), or a local
// constant that holds one of the two. <ports> is an expression that holds the unit's ports: the unit's own code and the
// core name them differently, and both mean the ports of the one class that declares them (`config.ports`).
// <name> is a string literal, a template literal over identifiers, a member of the object with the LVars' names, an
// option an LVar was passed on as (`powerLVar: settings.lvars.POWER`, read as `this.options.powerLVar`), one of the
// names a panel.xml key gives (`config.dynamicNames`), a condition that chooses between two of these, or a local constant
// that holds one of them.
// <type> is SimVarValueType.X or a string literal. An identifier in a name is resolved when it is a constant of a module.
//
// A port or an LVar's name that travels in another form ends in a call whose port or name is not known, and that call
// stops the extraction. So do the other uses of SimVar and Coherent, and an SDK class that reaches SimVars itself.

/** An LVar or a K event in a text, also inside a calculator code. */
const NAME_IN_TEXT = /(^|[^A-Za-z])[LK]:/;

const NO_PORT = "direct";
/** Globals that read SimVars or hear key events. */
const UNKNOWN_GLOBALS = ["Simplane", "GameVar", "RegisterViewListener"];

/**
 * @typedef {object} SitesConfig
 * @property {string[]} ports The expressions that hold the ports, as the source writes them
 * @property {{file: string, class: string, choosing: string[], gateHash: string}} portClass The class that declares the
 * ports, its getters that choose between ports, and the hash of its gate (`hold` in project.mjs)
 * @property {string} gate The method of the ports that gates a GPS SimVar
 * @property {string[]} portFiles The files with the classes of a port: their `read` and `write` pass a name through
 * @property {{file: string, object: string, function: string}} lvars The file of the LVars, the name every variable and
 * field with their names has, and the function that builds it
 * @property {Record<string, string>} dynamicNames The expressions that hold a name from panel.xml, with the path of the key
 * @property {{file: string, known: Record<string, string>}} sdk The code of the SDK, and the classes of it that reach
 * SimVars and may be used, each with the reason why no list lacks a name for it
 * @property {string[]} coherentCalls The calls and events of Coherent that carry no name
 * @property {Record<string, string>} [nameFunctions] The functions that read or write the name they are given, with the file of each
 * @property {string} receiverFolder The folder of the model of the GPS receiver. It takes the aircraft's state from the
 * simulator, so its reads are listed apart from the interface (`source: "receiver"`)
 */

/**
 * The classes and functions of the SDK that read or write a SimVar or send a K event, themselves or through others they
 * name. The SDK is one file, with every declaration at the start of a line and its end on a line of its own.
 */
function simVarClasses(sdk) {
    const code = new Map([...sdk.matchAll(/^(?:async )?(?:class|function) (\w+)[\s\S]*?^}/gm)]
        .map(m => [m[1], m[0].replace(/\/\*[\s\S]*?\*\/|\/\/.*/g, "")]));
    if (code.size === 0) throw new Error("The code of the SDK is in a form this extraction does not know: no class found");
    const reaching = new Set([...code.keys()].filter(name => /\b(SimVar\.[GS]et|triggerKey)/.test(code.get(name))));
    for (let before = 0; before < reaching.size;) {
        before = reaching.size;
        for (const [name, text] of code) if (text.match(/\w+/g).some(word => reaching.has(word))) reaching.add(name);
    }
    return reaching;
}

/**
 * The ports: the public fields and getters of the class with the type of a port. A getter that only returns another port is
 * a second name of that port and stands for it; one that chooses must be known, and keeps its own name.
 * @param {import("./project.mjs").Project} project
 * @param {{file: string, class: string, choosing?: string[]}} config
 * @returns {Map<string, string>} The name of each port in the code, and the port it is
 */
export function interconnectPorts(project, {file, class: className, choosing = []}) {
    const {ts, at} = project;
    const own = project.file(file).statements.find(s => ts.isClassDeclaration(s) && s.name?.text === className);
    if (own === undefined) throw new Error(`${file}: no class ${className} found`);
    const ports = new Map();
    for (const member of own.members) {
        if (ts.getCombinedModifierFlags(member) & (ts.ModifierFlags.Private | ts.ModifierFlags.Protected)) continue;
        if (!(ts.isPropertyDeclaration(member) || ts.isGetAccessorDeclaration(member))) continue;
        if (member.type === undefined) throw new Error(`${at(member)}: ${member.name.getText()} has no type, so it is not known whether it is a port`);
        if (!/^(Input|Output)Port$/.test(member.type.getText())) continue;
        const [statement] = ts.isGetAccessorDeclaration(member) ? member.body.statements : [];
        const returned = statement !== undefined && ts.isReturnStatement(statement) ? statement.expression : undefined;
        const isSecondName = returned !== undefined && ts.isPropertyAccessExpression(returned)
            && returned.expression.kind === ts.SyntaxKind.ThisKeyword;
        if (ts.isGetAccessorDeclaration(member) && !isSecondName && !choosing.includes(member.name.getText())) {
            throw new Error(`${at(member)}: the port ${member.name.getText()} is chosen in a form this extraction does not know`);
        }
        ports.set(member.name.getText(), isSecondName ? returned.name.text : member.name.getText());
    }
    if (ports.size === 0) throw new Error(`${file}: the class ${className} has no ports`);
    for (const [name, target] of ports) {
        if (target !== name && ports.get(target) !== target) throw new Error(`${file}: the port ${name} returns ${target}, which is no port of its own`);
    }
    return ports;
}

/**
 * @param {import("./project.mjs").Project} project
 * @param {import("typescript/ast").SourceFile[]} files The files the unit reaches
 * @param {{constant: string, name: string}[]} lvars
 * @param {SitesConfig} config
 * @returns {{access: "read" | "write", name: string, kind: "lvar" | "simvar" | "kevent", valueType: string, port: string,
 * gated: boolean, receiver: boolean, dynamic: boolean, at: string}[]}
 */
export function extractSites(project, files, lvars, config) {
    const {ts, at} = project;
    const ports = interconnectPorts(project, config.portClass);
    project.hold(config.portClass.file, config.portClass.class, config.gate, config.portClass.gateHash);
    const sdkClasses = simVarClasses(project.text(config.sdk.file));
    const byMember = new Map(lvars.map(l => [l.constant, l.name]));
    const sites = [];
    const consumed = new Set();     // the texts that are the name of a site
    const usedDynamic = new Set();
    const options = new Map();      // the option an LVar is passed on as -> {name, node}
    const usedOptions = new Set();

    const walk = (visit) => {
        for (const file of files) {
            const step = node => {
                // The names themselves, which extractLVars has read
                if (file.fileName === config.lvars.file && ts.isFunctionDeclaration(node) && node.name.text === config.lvars.function) return;
                visit(node);
                node.forEachChild(step);
            };
            step(file);
        }
    };
    /** The expression without parentheses and `!` */
    const inner = (node) => {
        let result = node;
        while (ts.isParenthesizedExpression(result) || ts.isNonNullExpression(result)) result = result.expression;
        return result;
    };

    // The LVars' names

    const isLVarsObject = (node) => ts.isIdentifier(node) && node.text === config.lvars.object
        || ts.isPropertyAccessExpression(node) && node.name.text === config.lvars.object;
    /** The LVar of `<lvars>.MEMBER`, or null for another expression */
    const lvarMember = (node) => {
        if (!ts.isPropertyAccessExpression(node) || !isLVarsObject(inner(node.expression))) return null;
        const name = byMember.get(node.name.text);
        if (name === undefined) throw new Error(`${at(node)}: ${node.getText()} is no LVar of ${config.lvars.file}`);
        return name;
    };

    walk(node => {
        if (!ts.isPropertyAssignment(node)) return;
        const name = lvarMember(inner(node.initializer));
        if (name === null) return;
        const option = node.name.getText();
        if (options.has(option)) throw new Error(`${at(node)}: the option ${option} passes on ${name}, and ${options.get(option).name} at ${at(options.get(option).node)}`);
        options.set(option, {name, node});
    });

    // The ports

    /** The declaration of the local variable or constant a name stands for, the innermost around it, or null */
    const localDeclaration = (identifier) => {
        for (let scope = identifier.parent; scope !== undefined; scope = scope.parent) {
            if (ts.isFunctionLike(scope) && scope.parameters.some(p => ts.isIdentifier(p.name) && p.name.text === identifier.text)) break;
            for (const statement of scope.statements ?? []) {
                if (!ts.isVariableStatement(statement)) continue;
                for (const declaration of statement.declarationList.declarations) {
                    if (ts.isIdentifier(declaration.name) && declaration.name.text === identifier.text) return declaration;
                }
            }
        }
        return null;
    };

    /** @returns {{port: string, gated: boolean} | null} The port an expression is, or null when it is none in a known form */
    const portOf = (expression) => {
        const node = inner(expression);
        if (ts.isIdentifier(node)) {
            const declaration = localDeclaration(node);
            const port = declaration?.initializer === undefined ? null : portOf(declaration.initializer);
            if (port !== null && !(declaration.parent.flags & ts.NodeFlags.Const)) {
                throw new Error(`${at(declaration)}: ${node.text} is no constant, so the port it stands for is not known`);
            }
            return port;
        }
        if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression) && node.expression.name.text === config.gate
            && config.ports.includes(node.expression.expression.getText())) {
            const gated = portOf(node.arguments[0]);
            if (gated === null) throw new Error(`${at(node)}: the port ${node.arguments[0].getText()} is in a form this extraction does not know`);
            if (gated.gated) throw new Error(`${at(node)}: ${config.gate}() of a port that is already gated`);
            return {port: gated.port, gated: true};
        }
        if (ts.isPropertyAccessExpression(node) && config.ports.includes(node.expression.getText()) && ports.has(node.name.text)) {
            return {port: ports.get(node.name.text), gated: false};
        }
        return null;
    };

    // The names and types

    const isConstant = (node) => ts.isIdentifier(node) && project.declaration(node.getSourceFile(), node.text) !== null;
    /** @returns {{name: string, dynamic: boolean}[]} One name, or both of a condition */
    const namesOf = (expression) => {
        const node = inner(expression);
        if (ts.isConditionalExpression(node)) return [...namesOf(node.whenTrue), ...namesOf(node.whenFalse)];
        if (ts.isStringLiteralLikeNode(node)) {
            consumed.add(node);
            return [{name: node.text, dynamic: false}];
        }
        if (ts.isTemplateExpression(node)) {
            consumed.add(node.head);
            let name = node.head.text;
            for (const span of node.templateSpans) {
                if (!ts.isIdentifier(span.expression)) {
                    throw new Error(`${at(node)}: the name ${node.getText()} has a placeholder that is no plain identifier`);
                }
                name += `${isConstant(span.expression) ? project.value(span.expression).text : `<${span.expression.text}>`}${span.literal.text}`;
            }
            return [{name, dynamic: false}];
        }
        if (isConstant(node)) return [{name: project.value(node).text, dynamic: false}];
        const lvar = lvarMember(node);
        if (lvar !== null) return [{name: lvar, dynamic: false}];
        const key = config.dynamicNames[node.getText()];
        if (key !== undefined) {
            usedDynamic.add(node.getText());
            return [{name: `<${key}>`, dynamic: true}];
        }
        if (ts.isPropertyAccessExpression(node) && options.has(node.name.text)) {
            usedOptions.add(node.name.text);
            return [{name: options.get(node.name.text).name, dynamic: false}];
        }
        if (ts.isIdentifier(node)) {
            const local = localDeclaration(node);
            if (local?.initializer !== undefined && local.parent.flags & ts.NodeFlags.Const) return namesOf(local.initializer);
        }
        throw new Error(`${at(node)}: the name ${node.getText()} is in a form this extraction does not know`);
    };

    const isType = (node) => ts.isStringLiteral(node) || ts.isPropertyAccessExpression(node) && node.expression.getText() === "SimVarValueType";
    const typeOf = (node) => {
        if (isType(node)) return ts.isStringLiteral(node) ? node.text : node.name.text;
        throw new Error(`${at(node)}: the value type ${node.getText()} is neither a SimVarValueType member nor a string`);
    };

    const record = (call, access, {port, gated}) => {
        const expected = access === "write" ? 3 : 2;
        if (call.arguments.length !== expected) {
            throw new Error(`${at(call)}: ${call.expression.getText()} is called with ${call.arguments.length} arguments, ${expected} expected`);
        }
        recordNames(call, access, {port, gated});
    };
    const recordNames = (call, access, {port, gated}) => {
        const valueType = typeOf(call.arguments[1]);
        const receiver = call.getSourceFile().fileName.startsWith(config.receiverFolder);
        for (const {name, dynamic} of namesOf(call.arguments[0])) {
            let kind = "simvar";
            if (name.startsWith("L:")) {
                if (!lvars.some(l => l.name === name)) throw new Error(`${at(call)}: ${name} is an LVar that ${config.lvars.file} does not declare`);
                kind = "lvar";
            } else if (name.startsWith("K:")) {
                if (access === "read") throw new Error(`${at(call)}: the K event ${name} is read`);
                kind = "kevent";
            }
            sites.push({access, name, kind, valueType, port, gated, receiver, dynamic, at: at(call)});
        }
    };

    /** `SimVar.SetSimVarValue(simVar, unit, value)` in the `write` of a port: the sites are the calls of the port */
    const passesThrough = (call) => {
        if (!config.portFiles.includes(call.getSourceFile().fileName)) return false;
        let method = call.parent;
        while (method !== undefined && !ts.isFunctionLike(method)) method = method.parent;
        return method !== undefined && ts.isMethodDeclaration(method) && ["read", "write"].includes(method.name.getText())
            && ts.isIdentifier(call.arguments[0]) && method.parameters[0]?.name.getText() === call.arguments[0].text;
    };

    // The functions that are given a name

    const accessOf = (call) => ts.isPropertyAccessExpression(call.expression) && call.expression.expression.getText() === "SimVar"
        ? {GetSimVarValue: "read", SetSimVarValue: "write"}[call.expression.name.text] : undefined;
    const handedOn = new Set();         // the calls of SimVar that take the name and the type from the parameters
    const nameFunctions = new Map();    // function -> what it does with the name
    for (const [name, path] of Object.entries(config.nameFunctions ?? {})) {
        const own = project.file(path).statements.find(s => ts.isFunctionDeclaration(s) && s.name?.text === name);
        if (own === undefined) throw new Error(`${path}: no function ${name} found`);
        const [first, second] = own.parameters.map(p => p.name.getText());
        const accesses = new Set();
        const visit = (node) => {
            if (ts.isCallExpression(node) && accessOf(node) !== undefined
                && node.arguments[0]?.getText() === first && node.arguments[1]?.getText() === second) {
                handedOn.add(node);
                accesses.add(accessOf(node));
            }
            node.forEachChild(visit);
        };
        visit(own);
        nameFunctions.set(name, accesses);
    }
    const calledFunctions = new Set();

    walk(node => {
        if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && nameFunctions.has(node.expression.text)) {
            calledFunctions.add(node.expression.text);
            for (const access of nameFunctions.get(node.expression.text)) recordNames(node, access, {port: NO_PORT, gated: false});
            return;
        }
        if (!ts.isCallExpression(node) || !ts.isPropertyAccessExpression(node.expression) || handedOn.has(node)) return;
        const method = node.expression.name.text;
        const target = node.expression.expression;
        const called = node.expression.getText();
        if (method === "SetSimVarValue" || method === "GetSimVarValue") {
            if (target.getText() !== "SimVar") throw new Error(`${at(node)}: ${called} is no call of SimVar`);
            if (!passesThrough(node)) record(node, method === "SetSimVarValue" ? "write" : "read", {port: NO_PORT, gated: false});
        } else if (/VarValue|triggerKey/i.test(method)) {
            throw new Error(`${at(node)}: ${called} reads, writes or sends a name in a form this extraction does not know`);
        } else if (method === "write" || method === "read") {
            const port = portOf(target);
            if (port !== null) record(node, method, port);
            else if (node.arguments.some(ts.isSpreadElement) || node.arguments.length >= 3 || node.arguments.length >= 2 && isType(node.arguments[1])) {
                throw new Error(`${at(node)}: the port ${target.getText()} is in a form this extraction does not know (the ports are ${[...ports.keys()].join(", ")})`);
            }
        }
    });

    for (const [name, accesses] of nameFunctions) {
        if (accesses.size === 0) throw new Error(`${config.nameFunctions[name]}: ${name} neither reads nor writes the name it is given. Remove or correct the entry`);
        if (!calledFunctions.has(name)) throw new Error(`${name} of ${config.nameFunctions[name]} is never called. Remove or correct the entry`);
    }

    // What may be left over: nothing that could carry a name

    const isCallee = (node) => ts.isCallExpression(node.parent) && node.parent.expression === node;
    walk(node => {
        const unknown = (what) => new Error(`${at(node)}: ${what} is used in a form this extraction does not know: ${node.parent.getText().split("\n")[0]}`);

        if (ts.isImportDeclaration(node) && /msfs-sdk/.test(node.moduleSpecifier.text)) {
            const bindings = node.importClause?.namedBindings;
            if (bindings === undefined || !ts.isNamedImports(bindings)) {
                throw new Error(`${at(node)}: the SDK is imported as a whole, so what the unit takes from it is not known`);
            }
            const reader = bindings.elements.map(e => (e.propertyName ?? e.name).text)
                .find(name => sdkClasses.has(name) && !Object.hasOwn(config.sdk.known, name));
            if (reader !== undefined) {
                throw new Error(`${at(node)}: ${reader} of the SDK reads or writes SimVars itself, which this extraction does not see`);
            }
        }
        if (ts.isPropertyAccessExpression(node) && ["read", "write"].includes(node.name.text) && !isCallee(node) && portOf(node.expression) !== null) {
            throw unknown(node.getText());
        }
        if (ts.isIdentifier(node) && nameFunctions.has(node.text) && !isCallee(node) && !ts.isFunctionDeclaration(node.parent)
            && !(ts.isImportSpecifier(node.parent) && node.parent.propertyName === undefined)) throw unknown(node.text);
        if (ts.isIdentifier(node)) {
            const access = node.parent;
            const call = ts.isPropertyAccessExpression(access) && isCallee(access) ? access.parent : null;
            if (node.text === "SimVar" && !(call !== null && ["SetSimVarValue", "GetSimVarValue"].includes(access.name.text))
                || node.text === "Coherent" && !(call !== null && config.coherentCalls.includes(call.arguments[0]?.text))
                // A function that is handed a port may read any name through it
                || ts.isParameterDeclaration(access.parent) && /^(Input|Output)Port$/.test(node.text) && !config.portFiles.includes(node.getSourceFile().fileName)
                || UNKNOWN_GLOBALS.includes(node.text)) throw unknown(node.text);
        }
        if ((ts.isStringLiteralLikeNode(node) || ts.isTemplateHead(node) || ts.isTemplateMiddleOrTemplateTail(node))
            && NAME_IN_TEXT.test(node.text) && !consumed.has(node)) {
            throw new Error(`${at(node)}: "${node.text}" is an LVar or a K event in a form this extraction does not know`);
        }
    });

    for (const [option, {name, node}] of options) {
        if (!usedOptions.has(option)) throw new Error(`${at(node)}: ${name} is passed on as ${option}, which no site this extraction knows uses`);
    }
    for (const expression of Object.keys(config.dynamicNames)) {
        if (!usedDynamic.has(expression)) throw new Error(`No site reads the name ${expression}, which the extraction expects from ${config.dynamicNames[expression]}. Remove or correct the entry`);
    }
    return sites;
}

/** `receiver` when only the receiver's model reads it, `interface` when any other read goes through a port, else `direct`. */
const sourceOf = (own) => {
    const others = own.filter(s => !s.receiver);
    if (others.length === 0) return "receiver";
    return others.some(s => s.port !== NO_PORT) ? "interface" : "direct";
};
const unique = (values) => [...new Set(values)].sort();
const byName = (a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0);
const viaOf = (sites) => {
    const seen = new Map(sites.map(s => [`${s.port}|${s.gated}`, {port: s.port, gated: s.gated}]));
    return [...seen.values()].sort((a, b) => (a.port < b.port ? -1 : a.port > b.port ? 1 : (a.gated ? 1 : 0) - (b.gated ? 1 : 0)));
};

/**
 * The lists of the sites, one entry per name however many places write or read it.
 * @param {ReturnType<typeof extractSites>} sites
 * @param {{name: string, deprecated: boolean}[]} lvars
 */
export function summarizeSites(sites, lvars) {
    const named = (predicate) => {
        const groups = new Map();
        for (const site of sites.filter(predicate)) {
            if (!groups.has(site.name)) groups.set(site.name, []);
            groups.get(site.name).push(site);
        }
        return groups;
    };

    const lvarSites = named(s => s.kind === "lvar");
    const lvarList = lvars.map(({name, deprecated}) => {
        const own = lvarSites.get(name) ?? [];
        const writes = own.filter(s => s.access === "write");
        const reads = own.filter(s => s.access === "read");
        if (own.length === 0) {
            throw new Error(`${name} is declared, but the unit neither writes nor reads it in a form this extraction knows`);
        }
        return {
            name,
            direction: writes.length > 0 && reads.length > 0 ? "both" : writes.length > 0 ? "written" : "read",
            valueTypes: unique(own.map(s => s.valueType)),
            writeVia: viaOf(writes),
            readVia: unique(reads.map(s => s.port)),
            deprecated,
        };
    });

    const written = (kind) => [...named(s => s.access === "write" && s.kind === kind)].map(([name, own]) => ({
        name,
        valueTypes: unique(own.map(s => s.valueType)),
        writeVia: viaOf(own),
    })).sort(byName);

    const simVarsRead = [...named(s => s.access === "read" && s.kind === "simvar")].map(([name, own]) => {
        const entry = {
            name,
            valueTypes: unique(own.map(s => s.valueType)),
            readVia: unique(own.map(s => s.port)),
            source: sourceOf(own),
        };
        return own.some(s => s.dynamic) ? {...entry, dynamic: true} : entry;
    }).sort(byName);

    return {lvars: lvarList, simVarsWritten: written("simvar"), kEvents: written("kevent"), simVarsRead};
}
