// The TypeScript compiler API of the submodule, for the developer lists. Not a dependency of the site: the extraction
// runs only where the submodule's dependencies are installed.
import {createRequire} from "node:module";
import {join} from "node:path";
import {fileURLToPath} from "node:url";

const SUBMODULE = "vendor/kln89";
const vendorPackage = join(fileURLToPath(new URL("../../..", import.meta.url)), SUBMODULE, "package.json");

let loaded = null;

/** @returns {typeof import("typescript")} */
export function loadTypeScript() {
    if (loaded === null) {
        try {
            loaded = createRequire(vendorPackage)("typescript");
        } catch (e) {
            throw new Error(`The TypeScript of the submodule is not installed: run "npm ci --prefix ${SUBMODULE}" (${e.message})`);
        }
    }
    return loaded;
}
