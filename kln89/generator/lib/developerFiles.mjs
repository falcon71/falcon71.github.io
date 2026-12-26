// Where the developer lists and the files around them lie in the site.
import {join} from "node:path";
import {fileURLToPath} from "node:url";

export const SITE = join(fileURLToPath(new URL("../..", import.meta.url)));
export const DATA = join(SITE, "src", "data", "developers");
export const GENERATED = join(DATA, "generated");
export const ANNOTATIONS_FILE = join(DATA, "annotations.json");
