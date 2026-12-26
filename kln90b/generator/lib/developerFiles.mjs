// The files of the developer lists in the data folder of the site, and the prefix of the unit's names. How the generated
// files are written and read is in shared/generator/developer/listFiles.mjs.
import {dirname, join} from "node:path";
import {fileURLToPath} from "node:url";

export const SITE = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
export const DATA = join(SITE, "src", "data", "developers");
export const GENERATED = join(DATA, "generated");
export const ANNOTATIONS_FILE = join(DATA, "annotations.json");
export const ALLOWLIST_FILE = join(DATA, "name-allowlist.json");
export const PAGES = join(SITE, "src", "content", "docs", "developers");

/** What the names of the unit start with (`H:KLN90B_ENT_Push`). */
export const PREFIX = "KLN90B_";
