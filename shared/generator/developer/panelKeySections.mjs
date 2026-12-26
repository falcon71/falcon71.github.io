// The check of the panel.xml page against the generated key list. The keys of that page are written by hand, one `###`
// section for each key under `## Keys`, so that every key is a heading of the table of contents and its prose can carry
// code formatting and links. This check holds the page to the list (panel-keys.json):
//   - every key has exactly one section, headed by its path as plain text, and no section names anything else;
//   - the sections stand in the order of the list;
//   - the two lines under the heading (after one blank line) are exactly what the list implies: `**Values:** ...<br />` and `**Default:** ...`.
// The prose under the lines is not checked here; the name check (nameCheck.mjs) reads it like any other text.
//
// The fixed form of the lines, by the kind of the key (a kind it does not know stops the check):
//   boolean, choice    Values: each value in code formatting, separated by ", ".
//   boolean-or-simvar  The same, with "a SimVar name" in plain text for the SimVar form, and, when the key has a
//                      `trueSimVar`, "; `true` means `<SimVar>`" after the list.
//   string             Values: Text
//   number             Values: a number from `min` to `max`; "a whole number" when the key has `whole`
//   name               Values: letters, digits and `_`
//   any key            Default: the default in code formatting, or "empty" when it is empty.

const KINDS = ["boolean", "choice", "boolean-or-simvar", "string", "number", "name"];
const SIMVAR_FORM = "a SimVar name";
const code = text => `\`${text}\``;

/** The Values line of a key, without its line break (`<br />` is added by the caller). */
export function valuesText(key) {
    if (!KINDS.includes(key.kind)) {
        throw new Error(`The panel.xml key ${key.path} has the kind "${key.kind}", for which the check has no fixed form of the Values line (${KINDS.join(", ")})`);
    }
    if (key.kind === "string") return "Text";
    if (key.kind === "name") return `letters, digits and ${code("_")}`;
    if (key.kind === "number") {
        if (!Number.isFinite(key.min) || !Number.isFinite(key.max)) {
            throw new Error(`The panel.xml key ${key.path} is a number without two limits (min ${key.min}, max ${key.max}), for which the check has no fixed form of the Values line`);
        }
        return `${key.whole ? "a whole number" : "a number"} from ${code(key.min)} to ${code(key.max)}`;
    }
    const list = key.values.map(value => value === SIMVAR_FORM ? value : code(value)).join(", ");
    return key.trueSimVar ? `${list}; ${code("true")} means ${code(key.trueSimVar)}` : list;
}

/** @returns {string[]} The two lines the page must have under the heading of `key`, as they are written. */
export function expectedLines(key) {
    return [
        `**Values:** ${valuesText(key)}<br />`,
        `**Default:** ${key.default === "" ? "empty" : code(key.default)}`,
    ];
}

export const FENCE = /^\s*(`{3,}|~{3,})/;
/** Whether `line`, which `opening` matched as a fence, closes the fence opened with `fence`. */
export const FENCE_CLOSE = (opening, fence, line) => opening !== null && opening[1][0] === fence[0] && opening[1].length >= fence.length && line.trim() === opening[1];
const KEYS_HEADING = /^##\s+Keys\s*$/;
const H2 = /^##\s/;
const H3 = /^###\s+(.*?)\s*$/;

/**
 * @param {string} file Named in the messages
 * @param {string} text The page
 * @param {{path: string, kind: string, values: string[], default: string, trueSimVar?: string, min?: number, max?: number, whole?: boolean}[]} keys The generated list
 * @returns {string[]} One message for each difference, with file and line
 */
export function checkPanelKeySections(file, text, keys) {
    const lines = text.split(/\r?\n/);
    const errors = [];

    // The headings of the Keys section, not those inside a code block
    let fence = null;
    let start = -1;
    let end = lines.length;
    const sections = []; // {name, index}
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
        if (start === -1) {
            if (KEYS_HEADING.test(line)) start = index;
            return;
        }
        if (end === lines.length && H2.test(line)) {
            end = index;
            return;
        }
        if (end === lines.length) {
            const heading = H3.exec(line);
            if (heading !== null) sections.push({name: heading[1], index});
        }
    });
    if (start === -1) return [`${file}: there is no "## Keys" heading, under which the key sections stand`];

    const byPath = new Map(keys.map(key => [key.path, key]));
    const seen = new Map();
    for (const {name, index} of sections) {
        if (!byPath.has(name)) {
            const plain = name.replace(/`/g, "");
            const hint = plain !== name && byPath.has(plain) ? ` (write the path as plain text, without code formatting)` : "";
            errors.push(`${file}:${index + 1}: the section "${name}" is no panel.xml key of the generated list${hint}`);
        } else if (seen.has(name)) {
            errors.push(`${file}:${index + 1}: the key ${name} has a second section (the first is at line ${seen.get(name) + 1})`);
        } else {
            seen.set(name, index);
        }
    }
    for (const key of keys) {
        if (!seen.has(key.path)) errors.push(`${file}:${start + 1}: the key ${key.path} has no "### ${key.path}" section under "## Keys"`);
    }

    // The order, once the names are right: the first section out of place
    if (errors.length === 0) {
        const wrong = sections.findIndex(({name}, i) => name !== keys[i].path);
        if (wrong !== -1) {
            errors.push(`${file}:${sections[wrong].index + 1}: the section "${sections[wrong].name}" is out of order; the list has "${keys[wrong].path}" here`);
        }
    }

    // The Values and Default lines of each section
    for (const {name, index} of sections) {
        const key = byPath.get(name);
        if (key === undefined || seen.get(name) !== index) continue;
        const expected = expectedLines(key);
        const labels = ["Values", "Default"];
        const nextHeading = sections.find(s => s.index > index)?.index ?? end;
        expected.forEach((want, i) => {
            const at = index + 2 + i; // a blank line follows the heading
            const found = at < nextHeading ? lines[at].trimEnd() : "";
            if (found !== want) {
                errors.push(`${file}:${at + 1}: the ${labels[i]} line of ${name} must be\n    ${want}\n  and is\n    ${found === "" ? "(empty)" : found}`);
            }
        });
    }
    return errors;
}
