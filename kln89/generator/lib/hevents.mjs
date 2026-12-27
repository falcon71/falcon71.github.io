// The H events of the unit, from the file that declares them. The developer lists read the events through this module,
// and whatever else is made from the events reads them here too, so that the two cannot disagree.
//
// The file has one fixed form, line by line: a blank line, a comment, or
//   export const EVT_NAME = "Prefix_Name"; // optional trailing comment
// Any other line stops the extraction (fail rather than drop). The group of an event is the header of the `//` block
// above it, in effect from there to the next block. A header follows a blank line; a `//` comment elsewhere stops, because
// it would become a group. A block comment describes the file or one event and heads no group.

const DECLARATION = /^export const (EVT_[A-Z0-9_]+) = "([^"]*)";\s*(\/\/.*)?$/;
const GROUP_NAME = /^[A-Za-z][A-Za-z0-9 ,]*$/;

/** The header without the note in parentheses, an issue reference and a remark that something is temporary. */
const cleanHeader = (line) => line.slice(2).replace(/\s*(\(|#\d|\bTEMPORARY\b).*$/i, "").trim();

/**
 * @param {string} text The content of the file
 * @param {{publicPrefix: string, internalPrefix: string}} prefixes What the names of the two kinds start with. A public
 * event is one an aircraft or a pilot's hardware sends; the unit sends the internal ones to itself
 * @param {string} [where] Named in the error messages
 * @returns {{constant: string, name: string, group: string, internal: boolean}[]} Every event in file order. `constant` is
 * the name of its constant, which says what the control is where the event's name is borrowed
 */
export function extractHEvents(text, {publicPrefix, internalPrefix}, where = "HEvents.ts") {
    const events = [];
    const names = new Set();
    const constants = new Set();
    let group = null;
    let above = "blank"; // what the line above is
    let blockStart = null; // the line a block comment opened at
    text.split(/\r?\n/).forEach((raw, index) => {
        const line = raw.trim();
        const at = `${where}:${index + 1}`;
        const unknown = () => new Error(`${at}: a line in a form this extraction does not know: ${line}`);
        if (blockStart !== null || line.startsWith("/*")) {
            const from = blockStart === null ? 2 : 0;
            const end = line.indexOf("*/", from);
            if (blockStart === null) blockStart = at;
            if (end >= 0) {
                if (end + 2 < line.length) throw unknown();
                blockStart = null;
            }
            above = "comment";
            return;
        }
        if (line === "") {
            above = "blank";
            return;
        }
        if (line.startsWith("//")) {
            // A declaration commented out is code that is gone: it is neither an event nor the header of a group
            if (/^\/\/\s*export\s/.test(line)) return;
            if (above !== "header") {
                if (above !== "blank") throw new Error(`${at}: "${line}" would head a group, but no blank line is above it`);
                const header = cleanHeader(line);
                if (!GROUP_NAME.test(header)) {
                    throw new Error(`${at}: the comment block starts with "${line}", which is no group name (letters, digits, spaces and commas, before a note in parentheses)`);
                }
                group = header;
            }
            above = "header";
            return;
        }
        above = "event";
        const m = DECLARATION.exec(line);
        if (m === null) throw unknown();
        const [, constant, name] = m;
        const internal = name.startsWith(internalPrefix);
        const own = internal ? name.slice(internalPrefix.length) : name.startsWith(publicPrefix) ? name.slice(publicPrefix.length) : null;
        if (own === null || !/^[A-Za-z0-9_]+$/.test(own) || (!internal && /^Internal_/i.test(own))) {
            throw new Error(`${at}: the event name "${name}" is in a form this extraction does not know (${publicPrefix}... or ${internalPrefix}...)`);
        }
        if (group === null) throw new Error(`${at}: the event ${name} stands before any group comment`);
        if (names.has(name)) throw new Error(`${at}: the event name ${name} is declared twice`);
        if (constants.has(constant)) throw new Error(`${at}: the constant ${constant} is declared twice`);
        names.add(name);
        constants.add(constant);
        events.push({constant, name, group, internal});
    });
    if (blockStart !== null) throw new Error(`${blockStart}: the block comment is never closed`);
    if (events.length === 0) throw new Error(`${where}: no events found`);
    return events;
}

/**
 * The events a pilot's hardware or an aircraft sends: all but the internal ones, in file order.
 * @param {ReturnType<typeof extractHEvents>} events
 */
export function publicHEvents(events) {
    return events.filter(e => !e.internal);
}

/**
 * Stops at a string that starts like an event anywhere but in the file that declares them: it would be an event the list
 * does not have.
 * @param {import("./project.mjs").Project} project
 * @param {import("typescript/ast").SourceFile[]} files The files the unit reaches
 * @param {{file: string, publicPrefix: string, internalPrefix: string, prefixFiles?: string[]}} config `prefixFiles`:
 * files that may hold the public prefix alone, which the LVars share
 */
export function checkNoOtherEvents(project, files, {file, publicPrefix, internalPrefix, prefixFiles = []}) {
    const {ts, at} = project;
    for (const own of files) {
        if (own.fileName === file) continue;
        const visit = node => {
            if (ts.isStringLiteralLikeNode(node) || ts.isTemplateHead(node)) {
                const isPrefix = node.text === publicPrefix && prefixFiles.includes(own.fileName);
                const name = node.text.replace(/^H:/, "");
                if (!isPrefix && (name.startsWith(publicPrefix) || name.startsWith(internalPrefix) || name !== node.text)) {
                    throw new Error(`${at(node)}: "${node.text}" looks like an H event that ${file} does not declare`);
                }
            }
            node.forEachChild(visit);
        };
        visit(own);
    }
}
