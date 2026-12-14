// The extraction of the H events from kln90b's HEvents.ts. The hardware files (hardware-files.mjs) and the developer
// lists (developer-lists.mjs) both read the events through this module, so that the Controls page and the External
// hardware downloads cannot disagree.
//
// The file has one fixed form, line by line: a blank line, a comment line, or
//   export const EVT_NAME = "KLN90B_Name"; // optional trailing comment
// Any other line stops the extraction (fail rather than drop). The group of an event is the first line of the comment
// block above it, in effect from there to the next block.

const DECLARATION = /^export const (EVT_[A-Z0-9_]+) = "([^"]*)";\s*(\/\/.*)?$/;
const PUBLIC_NAME = /^KLN90B_[A-Za-z0-9_]+$/;
const INTERNAL_PREFIX = "KLN90B_Internal_";
const INTERNAL_NAME = /^KLN90B_Internal_[A-Za-z0-9_]+:?$/;
const GROUP_NAME = /^[A-Za-z][A-Za-z0-9 ,]*$/;

/**
 * @param {string} text The content of HEvents.ts
 * @param {string} [where] Named in the error messages
 * @returns {{constant: string, name: string, group: string, internal: boolean}[]} Every event of the file in file order,
 * the internal ones (`KLN90B_Internal_*`, which includes the `EVT_KEY` prefix) marked as such.
 */
export function extractHEvents(text, where = "HEvents.ts") {
    const events = [];
    const seen = new Set();
    let group = null;
    let inComment = false;
    text.split(/\r?\n/).forEach((raw, index) => {
        const line = raw.trim();
        const at = `${where}:${index + 1}`;
        if (line === "") {
            inComment = false;
            return;
        }
        if (line.startsWith("//")) {
            // A declaration commented out is code that is gone: it is neither an event nor the header of a group
            if (/^\/\/\s*export\s/.test(line)) return;
            if (!inComment) {
                // An issue reference and what follows it is not part of the name of the group
                const header = line.slice(2).replace(/\s*#\d+.*$/, "").trim();
                if (!GROUP_NAME.test(header)) {
                    throw new Error(`${at}: the comment block starts with "${line}", which is no group name (letters, digits, spaces and commas, after the issue reference is cut)`);
                }
                group = header;
            }
            inComment = true;
            return;
        }
        inComment = false;
        const m = DECLARATION.exec(line);
        if (m === null) {
            throw new Error(`${at}: a line in a form this extraction does not know: ${line}`);
        }
        const [, constant, name] = m;
        const internal = name.startsWith(INTERNAL_PREFIX);
        if (!(internal ? INTERNAL_NAME : PUBLIC_NAME).test(name)) {
            throw new Error(`${at}: the event name "${name}" is in a form this extraction does not know`);
        }
        if (group === null) {
            throw new Error(`${at}: the event ${name} stands before any group comment`);
        }
        if (seen.has(name)) {
            throw new Error(`${at}: the event name ${name} is declared twice`);
        }
        seen.add(name);
        events.push({constant, name, group, internal});
    });
    if (events.length === 0) {
        throw new Error(`${where}: no events found`);
    }
    return events;
}

/**
 * The events a pilot's hardware or an aircraft binds: all but the internal ones, in file order.
 * @param {ReturnType<typeof extractHEvents>} events
 */
export function publicHEvents(events) {
    return events.filter(e => !e.internal);
}
