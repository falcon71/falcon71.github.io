// The files of the developer lists in the data folder of the site, and how they are written.
import {existsSync, mkdirSync, readFileSync, writeFileSync} from "node:fs";
import {dirname, join} from "node:path";
import {fileURLToPath} from "node:url";

export const SITE = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
export const DATA = join(SITE, "src", "data", "developers");
export const GENERATED = join(DATA, "generated");
export const ANNOTATIONS_FILE = join(DATA, "annotations.json");
export const ALLOWLIST_FILE = join(DATA, "name-allowlist.json");
export const PAGES = join(SITE, "src", "content", "docs", "developers");

/** The generated file of each list. */
export const LIST_FILES = {
    hEvents: "h-events.json",
    lvars: "lvars.json",
    simVarsWritten: "simvars-written.json",
    kEvents: "k-events.json",
    simVarsRead: "simvars-read.json",
    panelKeys: "panel-keys.json",
};
export const PANEL_XML_FILE = "panel.xml";

/** A list as JSON with one entry on each line, so that a changed entry is one changed line. */
export function formatList(list, indent = "") {
    if (list.length === 0) return "[]";
    return `[\n${list.map(entry => `${indent}  ${JSON.stringify(entry)}`).join(",\n")}\n${indent}]`;
}

/** All lists as one JSON object, a list entry on each line. */
export function formatLists(lists) {
    return `{\n${Object.entries(lists).map(([name, list]) => `  ${JSON.stringify(name)}: ${formatList(list, "  ")}`).join(",\n")}\n}\n`;
}

/** Writes the generated files: one JSON file per list and the copy of cfg/panel.xml, byte for byte. */
export function writeGenerated(lists, panelXml, dir = GENERATED) {
    mkdirSync(dir, {recursive: true});
    for (const [name, file] of Object.entries(LIST_FILES)) {
        writeFileSync(join(dir, file), `${formatList(lists[name])}\n`);
    }
    writeFileSync(join(dir, PANEL_XML_FILE), panelXml);
}

/** Reads the generated lists back, for the name check. */
export function readGenerated(dir = GENERATED) {
    const lists = {};
    for (const [name, file] of Object.entries(LIST_FILES)) {
        const path = join(dir, file);
        if (!existsSync(path)) {
            throw new Error(`${path} does not exist. Run: npm run developer-lists`);
        }
        lists[name] = JSON.parse(readFileSync(path, "utf8"));
    }
    return lists;
}
