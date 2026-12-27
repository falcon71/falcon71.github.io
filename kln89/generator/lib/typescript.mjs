// The TypeScript of the submodule, for the developer lists: its syntax tree with the functions that ask what a node is,
// and the parser. Not a dependency of the site: the extraction runs only where the submodule's dependencies are installed.
//
// This is the API of TypeScript 7 (`typescript/ast`, `typescript/sync`), which the submodule has since b123f9fa. The API of
// TypeScript 6 (`ts.createSourceFile`, `ts.forEachChild`) is gone with it: a node visits its children itself.
import {createRequire} from "node:module";
import {join} from "node:path";
import {fileURLToPath} from "node:url";

const SUBMODULE = "vendor/kln89";
const vendorPackage = join(fileURLToPath(new URL("../../..", import.meta.url)), SUBMODULE, "package.json");

let loaded = null;

/** @returns {typeof import("typescript/ast") & {parse: (path: string, text: string) => import("typescript/ast").SourceFile}} */
export function loadTypeScript() {
    if (loaded === null) {
        const require = createRequire(vendorPackage);
        try {
            const {API} = require("typescript/sync");
            loaded = {...require("typescript/ast"), parse: parser(new API())};
        } catch (e) {
            throw new Error(`The TypeScript of the submodule is not installed: run "npm ci --prefix ${SUBMODULE}" (${e.message})`);
        }
    }
    return loaded;
}

/**
 * Parses a file from its text. Its `fileName` is the path as it was given.
 * @throws Error for a file with a syntax error: the parser repairs what it cannot read, and a repaired file may lack a
 * node. A source file does not carry its errors, so the compiler is asked for them on its own; without types it reports
 * those of the syntax only
 */
function parser(api) {
    return (path, text) => {
        const [error] = api.transpileModule(text, {fileName: path, reportDiagnostics: true}).diagnostics ?? [];
        if (error !== undefined) {
            throw new Error(`${path}:${error.startPosition.line + 1}: does not parse: ${error.text}`);
        }
        // The API makes the name of a file absolute
        const {sourceFile} = api.createSourceFile(`/${path}`, text);
        return Object.defineProperty(sourceFile, "fileName", {value: path});
    };
}
