// Where the developer lists read kln90b's files from: the working tree of the submodule (the pin), a release tag
// (`git show`, never a checkout) or, for the tests, a few files in memory.
import {spawnSync} from "node:child_process";
import {existsSync, readdirSync, readFileSync, statSync} from "node:fs";
import {join} from "node:path";

/** The directory with the unit's TypeScript, below the root of the kln90b repository. */
const SOURCE_DIR = "kln90b";

/** A TypeScript file of the unit that is not a test or a declaration file. */
export const isUnitSource = (path) =>
    path.startsWith(`${SOURCE_DIR}/`) && /\.tsx?$/.test(path) && !/\.d\.ts$/.test(path)
    && !/\.(test|spec)\.tsx?$/.test(path) && !path.includes("/test/") && !path.includes("node_modules/");

/**
 * @typedef {object} Source
 * @property {string} description What the lists were read from
 * @property {() => string[]} paths The unit's source files, with `/`, from the root of the kln90b repository
 * @property {(path: string) => Buffer | null} bytes A file's content, or null where it does not exist
 */

/** The files below `root` (the working tree of the submodule). @returns {Source} */
export function directorySource(root) {
    const walk = (dir, prefix) => readdirSync(dir).flatMap(name => {
        if (name === "node_modules") return [];
        const full = join(dir, name);
        return statSync(full).isDirectory() ? walk(full, `${prefix}${name}/`) : [`${prefix}${name}`];
    });
    return {
        description: `the working tree of ${root}`,
        paths: () => walk(join(root, SOURCE_DIR), `${SOURCE_DIR}/`).filter(isUnitSource).sort(),
        bytes: (path) => existsSync(join(root, path)) ? readFileSync(join(root, path)) : null,
    };
}

const git = (root, args, input) => {
    const result = spawnSync("git", ["-C", root, ...args], {input, maxBuffer: 256 * 1024 * 1024});
    if (result.status !== 0) {
        throw new Error(`git ${args.join(" ")} failed: ${(result.stderr ?? "").toString().trim() || result.error?.message}`);
    }
    return result.stdout;
};

/** The files of the repository at `root` as they are at `tag`, read without checking anything out. @returns {Source} */
export function gitSource(root, tag) {
    if (!/^[A-Za-z0-9][A-Za-z0-9._\/-]*$/.test(tag)) {
        throw new Error(`"${tag}" is no tag name`);
    }
    let commit;
    try {
        commit = git(root, ["rev-parse", "--verify", "--quiet", `${tag}^{commit}`]).toString().trim();
    } catch {
        throw new Error(`The submodule has no tag "${tag}". Fetch the tags first: git -C vendor/kln90b fetch origin --tags`);
    }
    const listed = git(root, ["ls-tree", "-r", "--name-only", commit]).toString().split("\n").filter(p => p !== "");
    const wanted = listed.filter(p => isUnitSource(p) || p === "cfg/panel.xml");
    // One process for all files
    const out = git(root, ["cat-file", "--batch"], wanted.map(p => `${commit}:${p}\n`).join(""));
    const content = new Map();
    let at = 0;
    for (const path of wanted) {
        const end = out.indexOf(0x0a, at);
        const [, type, size] = out.subarray(at, end).toString().split(" ");
        if (type !== "blob") throw new Error(`${path} is not a file at ${tag}`);
        content.set(path, out.subarray(end + 1, end + 1 + Number(size)));
        at = end + 1 + Number(size) + 1;
    }
    return {
        description: `${tag} (${commit.slice(0, 8)}) of ${root}`,
        paths: () => wanted.filter(isUnitSource).sort(),
        bytes: (path) => content.get(path) ?? null,
    };
}

/** Files given as a map of path to text, for the tests. @returns {Source} */
export function memorySource(files) {
    return {
        description: "memory",
        paths: () => Object.keys(files).filter(isUnitSource).sort(),
        bytes: (path) => path in files ? Buffer.from(files[path]) : null,
    };
}
