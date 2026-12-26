// The check of the pages whose entries are hand-written `###` sections, one for each H event and LVar, against the
// generated lists (h-events.json, lvars.json). The same idea as the panel.xml key sections (panelKeySections.mjs), whose
// fence handling it shares. The prefix of the unit's names (written UNIT_ here) comes in as an argument. The form:
//   - the heading is the name as plain text with its prefix: `### H:UNIT_ENT_Push`, `### L:UNIT_XTK`;
//   - an H event has no fixed lines;
//   - an LVar has, after one blank line, `**Unit:** <unit><br />` and `**Written by:** <who>` (with `<br />` after
//     <who> when the third line follows); a deprecated LVar has a third line starting `**Deprecated:**`, any other none.
// The prose is not checked here; the name check (nameCheck.mjs) reads it like any other text.
import {join, relative} from "node:path";
import {FENCE, FENCE_CLOSE} from "./panelKeySections.mjs";

const WRITTEN_BY = {written: "the unit", read: "your aircraft", both: "the unit and your aircraft"};
const DEPRECATED_PREFIX = "**Deprecated:**";
const DEPRECATED_LINE = /^\*\*Deprecated:\*\*\s+\S/;
const HEADING = /^(#{1,6})\s+(.*?)\s*$/;

/** The unit of an LVar as generated: its one value type. More than one is a form the check does not have. */
export function lvarUnit(lvar) {
    if (!Array.isArray(lvar.valueTypes) || lvar.valueTypes.length !== 1) {
        throw new Error(`The LVar ${lvar.name} has ${lvar.valueTypes?.length ?? 0} value types (${(lvar.valueTypes ?? []).join(", ")}); the form of the Unit line has none for that, so the check stops`);
    }
    return lvar.valueTypes[0];
}

/** @returns {string[]} The lines an LVar section must have after the blank line, as they are written (the third is only checked for its start). */
export function expectedLvarLines(lvar) {
    const writtenBy = WRITTEN_BY[lvar.direction];
    if (writtenBy === undefined) {
        throw new Error(`The LVar ${lvar.name} has the direction "${lvar.direction}", for which the check has no fixed form of the Written by line (${Object.keys(WRITTEN_BY).join(", ")})`);
    }
    return [
        `**Unit:** ${lvarUnit(lvar)}<br />`,
        `**Written by:** ${writtenBy}${lvar.deprecated ? "<br />" : ""}`,
    ];
}

/** The headings of a page that are not inside a code block: {level, name, index}. */
export function headingsOutsideFences(lines) {
    let fence = null;
    const headings = [];
    lines.forEach((line, index) => {
        const opening = FENCE.exec(line);
        if (fence !== null) {
            if (FENCE_CLOSE(opening, fence, line)) fence = null;
            return;
        }
        if (opening !== null) {
            fence = opening[1];
            return;
        }
        const heading = HEADING.exec(line);
        if (heading !== null) headings.push({level: heading[1].length, name: heading[2], index});
    });
    return headings;
}

/**
 * Checks the `###` sections of a page whose heading starts with `prefix` against a generated list.
 * @param {string} file Named in the messages
 * @param {string[]} lines The page
 * @param {{prefix: string, entries: {name: string}[], headingOf: (entry: any) => string, complete: boolean, noun: string, fixedLines?: (entry: any) => string[], isDeprecated?: (entry: any) => boolean}} spec
 *   `complete`: every entry must have a section (else the sections are a subset, in list order)
 * @returns {string[]}
 */
function checkSections(file, lines, headings, spec) {
    const errors = [];
    const byHeading = new Map(spec.entries.map(entry => [spec.headingOf(entry), entry]));
    const order = new Map(spec.entries.map((entry, i) => [spec.headingOf(entry), i]));
    const sections = headings.filter(h => h.level === 3 && h.name.replace(/`/g, "").startsWith(spec.prefix));
    const seen = new Map();
    for (const {name, index} of sections) {
        if (!byHeading.has(name)) {
            const plain = name.replace(/`/g, "");
            const hint = plain !== name && byHeading.has(plain) ? " (write the name as plain text, without code formatting)" : "";
            errors.push(`${file}:${index + 1}: the section "${name}" is no ${spec.noun} of the generated list${hint}`);
        } else if (seen.has(name)) {
            errors.push(`${file}:${index + 1}: the ${spec.noun} ${name} has a second section (the first is at line ${seen.get(name) + 1})`);
        } else {
            seen.set(name, index);
        }
    }
    if (spec.complete) {
        for (const entry of spec.entries) {
            const heading = spec.headingOf(entry);
            if (!seen.has(heading)) errors.push(`${file}: the ${spec.noun} ${entry.name} has no "### ${heading}" section`);
        }
    }

    // The order, once the names are right: the first section out of place
    if (errors.length === 0) {
        const own = sections.filter(s => seen.get(s.name) === s.index);
        let last = -1;
        let previous = null;
        for (const s of own) {
            const position = order.get(s.name);
            if (position < last) {
                errors.push(`${file}:${s.index + 1}: the section "${s.name}" is out of order; the list has it before "${previous}"`);
                break;
            }
            last = position;
            previous = s.name;
        }
    }

    // The fixed lines of each section
    if (spec.fixedLines !== undefined) {
        for (const {name, index} of sections) {
            const entry = byHeading.get(name);
            if (entry === undefined || seen.get(name) !== index) continue;
            const nextHeading = headings.find(h => h.index > index)?.index ?? lines.length;
            const expected = spec.fixedLines(entry);
            const labels = ["Unit", "Written by"];
            // One blank line between the heading and the lines, or the first joins the paragraph before it
            if (index + 1 < nextHeading && lines[index + 1].trim() !== "") {
                errors.push(`${file}:${index + 2}: a blank line must follow the heading of ${name}, before the Unit line`);
            }
            expected.forEach((want, i) => {
                const at = index + 2 + i; // a blank line follows the heading
                const found = at < nextHeading ? lines[at].trimEnd() : "";
                if (found !== want) {
                    errors.push(`${file}:${at + 1}: the ${labels[i]} line of ${name} must be\n    ${want}\n  and is\n    ${found === "" ? "(empty)" : found}`);
                }
            });
            const third = index + 2 + expected.length;
            const thirdLine = third < nextHeading ? lines[third].trimEnd() : "";
            let last = third - 1; // the last fixed line
            if (spec.isDeprecated(entry)) {
                if (thirdLine.startsWith(DEPRECATED_PREFIX)) last = third;
                if (!DEPRECATED_LINE.test(thirdLine)) {
                    errors.push(`${file}:${third + 1}: ${name} is deprecated, so its third line must start with ${DEPRECATED_PREFIX} and name the replacement${thirdLine === "" ? "" : `; it is\n    ${thirdLine}`}`);
                }
            } else {
                for (let at = index + 1; at < nextHeading; at++) {
                    if (lines[at].startsWith(DEPRECATED_PREFIX)) errors.push(`${file}:${at + 1}: ${name} is not deprecated in the generated list, so it has no ${DEPRECATED_PREFIX} line`);
                }
            }
            // A blank line after the last fixed line, or the prose joins it
            if (last + 1 < nextHeading && lines[last + 1].trim() !== "") {
                errors.push(`${file}:${last + 2}: a blank line must follow the last fixed line of ${name}, before the prose`);
            }
        }
    }
    return errors;
}

const splitLines = text => text.split(/\r?\n/);

/**
 * The Variables page and the Controls page of a folder, against the generated lists: what check-developer-names.mjs runs.
 * A page that does not exist is skipped with a note.
 * @param {string} pagesDir The folder of the developer pages
 * @param {string} site The site folder, which the file names in the messages are relative to
 * @param {{lvars: any[], hEvents: any[]}} lists The generated lists
 * @param {string} prefix What the names of the unit start with
 * @param {(path: string) => boolean} exists
 * @param {(path: string) => string} read
 * @returns {{errors: string[], notes: string[]}}
 */
export function checkSectionPages(pagesDir, site, lists, prefix, exists, read) {
    const errors = [];
    const notes = [];
    for (const [name, check] of [
        ["variables.mdx", (file, text) => checkLvarPage(file, text, lists.lvars, prefix)],
        ["controls.mdx", (file, text) => checkControlsPage(file, text, lists.hEvents, lists.lvars, prefix)],
    ]) {
        const page = join(pagesDir, name);
        if (exists(page)) {
            errors.push(...check(relative(site, page).split("\\").join("/"), read(page)));
        } else {
            notes.push(`${name} does not exist yet, its sections are not checked`);
        }
    }
    return {errors, notes};
}

/**
 * The Variables page: every LVar has exactly one section, in the list's order, with the fixed lines.
 * @param {string} file
 * @param {string} text
 * @param {{name: string, direction: string, valueTypes: string[], deprecated: boolean}[]} lvars The generated list
 * @param {string} prefix What the names of the unit start with
 */
export function checkLvarPage(file, text, lvars, prefix) {
    const lines = splitLines(text);
    return checkSections(file, lines, headingsOutsideFences(lines), {
        prefix: `L:${prefix}`, entries: lvars, headingOf: l => l.name, complete: true, noun: "LVar",
        fixedLines: expectedLvarLines, isDeprecated: l => l.deprecated,
    });
}

/**
 * The Controls page: every H event has exactly one section (`### H:<name>`), in the list's order; LVar sections are
 * optional, each an LVar of the list at most once, in list order, with the fixed lines.
 * @param {string} file
 * @param {string} text
 * @param {{name: string}[]} hEvents The generated list (names without the `H:` prefix)
 * @param {{name: string, direction: string, valueTypes: string[], deprecated: boolean}[]} lvars The generated list
 * @param {string} prefix What the names of the unit start with
 */
export function checkControlsPage(file, text, hEvents, lvars, prefix) {
    const lines = splitLines(text);
    const headings = headingsOutsideFences(lines);
    return [
        ...checkSections(file, lines, headings, {
            prefix: `H:${prefix}`, entries: hEvents, headingOf: e => `H:${e.name}`, complete: true, noun: "H event",
        }),
        ...checkSections(file, lines, headings, {
            prefix: `L:${prefix}`, entries: lvars, headingOf: l => l.name, complete: false, noun: "LVar",
            fixedLines: expectedLvarLines, isDeprecated: l => l.deprecated,
        }),
    ];
}
