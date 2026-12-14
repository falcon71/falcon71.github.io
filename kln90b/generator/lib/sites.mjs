// The places where the unit writes and reads SimVars, LVars and K events, found with the TypeScript compiler API in
// every source file of kln90b/. Comments are not code and are never seen.
//
// Forms it knows (the name is a string literal, a template literal over identifiers, an LVAR_ constant of LVars.ts, or
// one of the DYNAMIC_NAMES; the type is SimVarValueType.X):
//   SimVar.SetSimVarValue(name, type, value)           a write with no port
//   SimVar.GetSimVarValue(name, type)                  a read with no port
//   <port>.write(name, type, value)                    a write through a port of the Interconnect
//   <port>.read(name, type)                            a read through a port of the Interconnect
// where <port> is this.interconnect.<port>, this.interconnect.gps(this.interconnect.<port>) (a GPS SimVar, which
// Output.WriteGPSSimVars gates), or a local constant of the enclosing function that holds one of the two.
// Anything else that looks like a site stops the extraction: a write or read call with two or more arguments, any other
// method of SimVar named ...SimVarValue..., a triggerKey call or TRIGGER_KEY_EVENT (the other ways to send a K event), an
// LVAR_ constant, an "L:KLN90B_" string or template, or a "K:" string used any other way.
import {loadTypeScript} from "./typescript.mjs";

/** The file that implements the ports. Its calls pass a name through; the sites are the callers of the ports. */
export const PORT_IMPLEMENTATION = "kln90b/Interconnect.ts";

/**
 * Reads in these files belong to the unit's model of its GPS receiver (position, time, antenna attitude), which takes
 * the aircraft's state from the simulator. They are listed apart from the interface reads (`source: "receiver"`). A name
 * read elsewhere too gets the source of that read: `interface` when it goes through a port, `direct` for a plain SimVar call.
 */
export const RECEIVER_MODEL_FILES = ["kln90b/Gps.ts", "kln90b/AntennaAttitude.ts", "kln90b/GpsMeasurement.ts"];

/** Names that are read from a panel.xml key at run time. The list names the key in angle brackets. */
export const DYNAMIC_NAMES = {
    "this.options.input.headingSimVar": "<Input.HeadingInput>",
    "this.settings.input.electricitySimVar": "<Input.ElectricitySimVar>",
};

const RECEIVER = "this.interconnect";
const NO_PORT = "direct";

/** The ports of the Interconnect: its public fields and getters. */
export function interconnectPorts(text, where = PORT_IMPLEMENTATION) {
    const ts = loadTypeScript();
    const file = ts.createSourceFile(where, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
    const ports = new Set();
    for (const statement of file.statements) {
        if (ts.isClassDeclaration(statement) && statement.name?.text === "Interconnect") {
            for (const member of statement.members) {
                const isPublic = !(ts.getCombinedModifierFlags(member) & (ts.ModifierFlags.Private | ts.ModifierFlags.Protected));
                if (isPublic && (ts.isPropertyDeclaration(member) || ts.isGetAccessor(member)) && ts.isIdentifier(member.name)) {
                    ports.add(member.name.text);
                }
            }
        }
    }
    if (ports.size === 0) {
        throw new Error(`${where}: the class Interconnect has no ports`);
    }
    return ports;
}

/**
 * @param {{path: string, text: string}[]} files The source files of kln90b/, without tests
 * @param {{constant: string, name: string}[]} lvars The declarations of LVars.ts
 * @param {Set<string>} ports The ports of the Interconnect (empty where the release has none)
 * @returns {{access: "read" | "write", name: string, kind: "lvar" | "simvar" | "kevent", valueType: string, port: string,
 * gated: boolean, receiver: boolean, dynamic: boolean}[]}
 */
export function extractSites(files, lvars, ports) {
    const ts = loadTypeScript();
    const byConstant = new Map(lvars.map(l => [l.constant, l.name]));
    const lvarNames = new Set(lvars.map(l => l.name));
    const sites = [];

    for (const {path, text} of files) {
        if (path === PORT_IMPLEMENTATION || path === "kln90b/LVars.ts") continue;
        const file = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true, path.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
        const here = node => `${path}:${file.getLineAndCharacterOfPosition(node.getStart(file)).line + 1}`;
        const consumed = new Set();
        const receiver = RECEIVER_MODEL_FILES.includes(path);

        const aliasInitializer = (identifier) => {
            for (let scope = identifier.parent; scope !== undefined; scope = scope.parent) {
                if (ts.isBlock(scope) || ts.isSourceFile(scope) || ts.isModuleBlock(scope)) {
                    for (const statement of scope.statements) {
                        if (!ts.isVariableStatement(statement)) continue;
                        for (const declaration of statement.declarationList.declarations) {
                            if (ts.isIdentifier(declaration.name) && declaration.name.text === identifier.text) {
                                if (declaration.initializer === undefined) {
                                    throw new Error(`${here(declaration)}: ${identifier.text} has no initializer`);
                                }
                                return declaration.initializer;
                            }
                        }
                    }
                }
            }
            throw new Error(`${here(identifier)}: ${identifier.text} is no local constant of its function; the port it stands for is not known`);
        };

        /** @returns {{port: string, gated: boolean}} */
        const portOf = (node, depth = 0) => {
            if (depth > 4) throw new Error(`${here(node)}: the port ${node.getText(file)} is behind too many aliases`);
            if (ts.isIdentifier(node)) {
                return portOf(aliasInitializer(node), depth + 1);
            }
            if (ts.isCallExpression(node) && node.expression.getText(file) === `${RECEIVER}.gps` && node.arguments.length === 1) {
                const inner = portOf(node.arguments[0], depth + 1);
                if (inner.gated) throw new Error(`${here(node)}: gps() of a port that is already gated`);
                return {port: inner.port, gated: true};
            }
            if (ts.isPropertyAccessExpression(node) && node.expression.getText(file) === RECEIVER) {
                if (!ports.has(node.name.text)) {
                    throw new Error(`${here(node)}: ${node.getText(file)} is no port of the Interconnect (${[...ports].join(", ")})`);
                }
                return {port: node.name.text, gated: false};
            }
            throw new Error(`${here(node)}: the port ${node.getText(file)} is in a form this extraction does not know`);
        };

        const nameOf = node => {
            if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
                if (node.text.includes("L:KLN90B_") || node.text.startsWith("K:")) consumed.add(node);
                return {name: node.text, dynamic: false};
            }
            if (ts.isIdentifier(node) && node.text.startsWith("LVAR_")) {
                const name = byConstant.get(node.text);
                if (name === undefined) throw new Error(`${here(node)}: ${node.text} is no constant of LVars.ts`);
                consumed.add(node);
                return {name, dynamic: false};
            }
            if (ts.isTemplateExpression(node)) {
                consumed.add(node);
                let name = node.head.text;
                for (const span of node.templateSpans) {
                    if (!ts.isIdentifier(span.expression)) {
                        throw new Error(`${here(node)}: the name ${node.getText(file)} has a placeholder that is no plain identifier`);
                    }
                    name += `<${span.expression.text}>${span.literal.text}`;
                }
                return {name, dynamic: false};
            }
            const dynamic = DYNAMIC_NAMES[node.getText(file)];
            if (dynamic !== undefined) return {name: dynamic, dynamic: true};
            throw new Error(`${here(node)}: the name ${node.getText(file)} is in a form this extraction does not know`);
        };

        const typeOf = node => {
            if (ts.isPropertyAccessExpression(node) && node.expression.getText(file) === "SimVarValueType") return node.name.text;
            throw new Error(`${here(node)}: the value type ${node.getText(file)} is no SimVarValueType member`);
        };

        const record = (call, access, port, gated, expected) => {
            if (call.arguments.length !== expected) {
                throw new Error(`${here(call)}: ${call.expression.getText(file)} is called with ${call.arguments.length} arguments, ${expected} expected`);
            }
            const {name, dynamic} = nameOf(call.arguments[0]);
            let kind = "simvar";
            if (name.startsWith("L:")) {
                if (!lvarNames.has(name)) throw new Error(`${here(call)}: ${name} is an LVar that LVars.ts does not declare`);
                kind = "lvar";
            } else if (name.startsWith("K:")) {
                kind = "kevent";
                if (access === "read") throw new Error(`${here(call)}: the K event ${name} is read`);
            }
            sites.push({access, name, kind, valueType: typeOf(call.arguments[1]), port, gated, receiver, dynamic});
        };

        const visit = node => {
            if (ts.isCallExpression(node) && ts.isPropertyAccessExpression(node.expression)) {
                const method = node.expression.name.text;
                const target = node.expression.expression;
                if (/VarValue|triggerKey/i.test(method) && method !== "SetSimVarValue" && method !== "GetSimVarValue") {
                    throw new Error(`${here(node)}: ${node.expression.getText(file)} reads, writes or sends a name in a form this extraction does not know`);
                }
                if (method === "SetSimVarValue" || method === "GetSimVarValue") {
                    if (target.getText(file) !== "SimVar") {
                        throw new Error(`${here(node)}: ${node.expression.getText(file)} is no call of SimVar`);
                    }
                    record(node, method === "SetSimVarValue" ? "write" : "read", NO_PORT, false, method === "SetSimVarValue" ? 3 : 2);
                } else if ((method === "write" || method === "read") && node.arguments.length >= 2) {
                    const {port, gated} = portOf(target);
                    record(node, method, port, gated, method === "write" ? 3 : 2);
                }
            }
            ts.forEachChild(node, visit);
        };
        visit(file);

        // No use of an LVar may be left over: it would be a site this extraction did not understand
        const stray = node => {
            if (ts.isIdentifier(node) && node.text.startsWith("LVAR_") && !consumed.has(node)
                && !ts.isImportSpecifier(node.parent) && !ts.isExportSpecifier(node.parent)) {
                throw new Error(`${here(node)}: ${node.text} is used in a form this extraction does not know`);
            }
            if ((ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) && !consumed.has(node)) {
                if (node.text.includes("L:KLN90B_")) {
                    throw new Error(`${here(node)}: the LVar name "${node.text}" is used in a form this extraction does not know`);
                }
                if (node.text.startsWith("K:") || node.text === "TRIGGER_KEY_EVENT") {
                    throw new Error(`${here(node)}: "${node.text}" is a K event sent in a form this extraction does not know`);
                }
            }
            if (ts.isTemplateExpression(node) && !consumed.has(node) && /L:KLN90B_|^K:/.test(node.head.text)) {
                throw new Error(`${here(node)}: the template ${node.getText(file)} builds a name in a form this extraction does not know`);
            }
            ts.forEachChild(node, stray);
        };
        stray(file);
    }
    return sites;
}

/** `receiver` when only the receiver model reads it, `interface` when any other read goes through a port, else `direct`. */
// Without ports (a release before the Interconnect, or --no-ports) interface and direct cannot be told apart: `other`.
const sourceOf = (own, withPorts) => {
    const others = own.filter(s => !s.receiver);
    if (others.length === 0) return "receiver";
    if (!withPorts) return "other";
    return others.some(s => s.port !== "direct") ? "interface" : "direct";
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
 * @param {{withPorts?: boolean}} [options] `withPorts: false` leaves `writeVia` and `readVia` empty: a release without the
 * Interconnect has no ports and no gating, and a list of it must not claim any
 */
export function summarizeSites(sites, lvars, {withPorts = true} = {}) {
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
            throw new Error(`${name} is declared in LVars.ts, but the unit neither writes nor reads it in a form this extraction knows`);
        }
        return {
            name,
            direction: writes.length > 0 && reads.length > 0 ? "both" : writes.length > 0 ? "written" : "read",
            valueTypes: unique(own.map(s => s.valueType)),
            writeVia: withPorts ? viaOf(writes) : [],
            readVia: withPorts ? unique(reads.map(s => s.port)) : [],
            deprecated,
        };
    });

    const written = (kind) => [...named(s => s.access === "write" && s.kind === kind)].map(([name, own]) => ({
        name,
        valueTypes: unique(own.map(s => s.valueType)),
        writeVia: withPorts ? viaOf(own) : [],
    })).sort(byName);

    const simVarsRead = [...named(s => s.access === "read" && s.kind === "simvar")].map(([name, own]) => {
        const entry = {
            name,
            valueTypes: unique(own.map(s => s.valueType)),
            readVia: withPorts ? unique(own.map(s => s.port)) : [],
            source: sourceOf(own, withPorts),
        };
        return own.some(s => s.dynamic) ? {...entry, dynamic: true} : entry;
    }).sort(byName);

    return {lvars: lvarList, simVarsWritten: written("simvar"), kEvents: written("kevent"), simVarsRead};
}
