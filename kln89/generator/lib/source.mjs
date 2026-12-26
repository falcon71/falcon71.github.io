// Where the developer lists read the unit's files from: the working tree of the submodule or, for the tests, a few files
// in memory.
import {existsSync, readFileSync, statSync} from "node:fs";
import {join} from "node:path";

/**
 * @typedef {object} Source
 * @property {string} description What the lists were read from
 * @property {(path: string) => Buffer | null} bytes The content of a file, or null where there is none. The path has `/`
 * and starts at the root of the submodule
 */

/** The files below `root` (the working tree of the submodule). @returns {Source} */
export function directorySource(root) {
    return {
        description: `the working tree of ${root}`,
        bytes: (path) => {
            const full = join(root, path);
            return existsSync(full) && statSync(full).isFile() ? readFileSync(full) : null;
        },
    };
}

/** Files given as a map of path to text, for the tests. @returns {Source} */
export function memorySource(files) {
    return {
        description: "memory",
        bytes: (path) => Object.hasOwn(files, path) ? Buffer.from(files[path]) : null,
    };
}
