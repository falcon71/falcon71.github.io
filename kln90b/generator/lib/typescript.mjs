// The TypeScript compiler API of the kln90b submodule, for the developer lists. Not a dependency of the site: the
// extraction runs only where the submodule's dependencies are installed (`npm ci --prefix vendor/kln90b`).
import {createRequire} from "node:module";
import {dirname, join} from "node:path";
import {fileURLToPath} from "node:url";

const vendorPackage = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "vendor", "kln90b", "package.json");

let loaded = null;

/** @returns {typeof import("typescript")} */
export function loadTypeScript() {
    if (loaded === null) {
        try {
            loaded = createRequire(vendorPackage)("typescript");
        } catch (e) {
            throw new Error(`The TypeScript of the kln90b submodule is not installed: run "npm ci --prefix vendor/kln90b" (${e.message})`);
        }
    }
    return loaded;
}
