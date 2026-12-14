// The name check of the aircraft developer pages. Every `L:KLN90B_...` and `H:KLN90B_...` name and every panel.xml key
// path the pages write must be one the pinned code has (the generated lists) or one on the allow list, which gives a
// reason for each entry. It runs before `astro build`, so that a name typed from memory fails the build.
//
// What is checked, in prose and in code blocks alike:
//   - every L:KLN90B_ and H:KLN90B_ name, wherever it stands in the text;
//   - a bare event name (KLN90B_ENT_Push, as in myevents.txt or a SPAD.neXt file) against the H events;
//   - a dotted panel.xml key path (Input.ObsSource) in code formatting or in a code block that is not XML: a token of
//     PascalCase elements whose first element is the first element of a key path in any case (Input, input, Output), or
//     whose last element is the last element of a key (Ouput.WriteGPSSimVars). The path must be a key, or a parent of one
//     (Input.Airdata). `Input.value` is no token: an element starts with a capital;
//   - the elements of an XML code block (language xml, html or none, with an element in it): each must be a key or a parent
//     of one, with its path taken from <Instrument> (a fragment without <Instrument> is matched at the end of a key path,
//     at an element boundary). A block whose title names another file and not panel.xml (title="sound.xml") is skipped;
//     a title without a file name, or one that names panel.xml ("KLN90B panel.xml snippet"), is checked.
// The text fields of the annotations file are checked the same way (checkAnnotationText), the key tokens anywhere in them.
// Not checked: the name of a key alone in prose (`AppArmSwitchInstalled`), because a single word in code formatting is
// also a variable, a SimVar or anything else; and the whole cfg/panel.xml shown through the PanelXml component, which is
// no text of the page.
import {readdirSync, readFileSync, statSync} from "node:fs";
import {join, relative} from "node:path";
import {pathInInstrument, xmlElements} from "./xmlPaths.mjs";

/**
 * @param {{hEvents: {name: string}[], lvars: {name: string}[], panelKeys: {path: string}[]}} lists The generated lists
 * @param {{name: string, reason: string}[]} allowlist
 * @returns {{names: Set<string>, bareEvents: Set<string>, keys: Set<string>, parents: Set<string>, roots: Set<string>,
 * lastElements: Set<string>, allowed: Set<string>}}
 */
export function knownNames(lists, allowlist) {
    const names = new Set([...lists.hEvents.map(e => `H:${e.name}`), ...lists.lvars.map(e => e.name)]);
    const bareEvents = new Set(lists.hEvents.map(e => e.name));
    const lastElements = new Set(lists.panelKeys.map(k => k.path.split(".").at(-1)));
    const keys = new Set(lists.panelKeys.map(k => k.path));
    const parents = new Set();
    const roots = new Set();
    for (const path of keys) {
        const elements = path.split(".");
        if (elements.length > 1) roots.add(elements[0]);
        for (let i = 1; i < elements.length; i++) parents.add(elements.slice(0, i).join("."));
    }
    const allowed = new Set();
    for (const entry of allowlist) {
        if (typeof entry?.name !== "string" || entry.name.trim() === "") {
            throw new Error(`The allow list has an entry without a name: ${JSON.stringify(entry)}`);
        }
        if (typeof entry.reason !== "string" || entry.reason.trim() === "") {
            throw new Error(`The allow list entry "${entry.name}" has no reason`);
        }
        if (allowed.has(entry.name)) throw new Error(`The allow list names "${entry.name}" twice`);
        allowed.add(entry.name);
    }
    return {names, bareEvents, keys, parents, roots, lastElements, allowed};
}

const FENCE = /^\s*(`{3,}|~{3,})(.*)$/;
const NAME_TOKEN = /\b[LH]:KLN90B_[A-Za-z0-9_]+/g;
const BARE_EVENT = /(?<![\w:])KLN90B_[A-Za-z0-9_]+/g;
const KEY_TOKEN = /(?<![\w.])[A-Za-z][A-Za-z0-9]*(?:\.[A-Z][A-Za-z0-9]*)+/g;
/** Languages of a block that may hold panel.xml, and the files a block title may name instead of it. */
const XML_LANGUAGES = ["xml", "html", ""];
const FILE_IN_TITLE = /[\w-]+\.(?:xml|cfg|json|js|ts|txt|html|ini)\b/g;
const INLINE_CODE = /(`+)(.+?)\1(?!`)/g;

/**
 * @param {string} file Named in the messages
 * @param {string} text The page
 * @param {ReturnType<typeof knownNames>} known
 * @returns {string[]} One message for each unknown name, with file and line
 */
export function checkPage(file, text, known) {
    const errors = [];
    const known_ = (name) => known.names.has(name) || known.allowed.has(name);
    const knownPath = (dotted) => known.keys.has(dotted) || known.parents.has(dotted) || known.allowed.has(dotted);
    const checkKeyTokens = (line, lineNo) => {
        for (const [token] of line.matchAll(KEY_TOKEN)) {
            const elements = token.split(".");
            const looksLikeKey = [...known.roots].some(root => root.toLowerCase() === elements[0].toLowerCase())
                || known.lastElements.has(elements.at(-1));
            if (looksLikeKey && !knownPath(token)) {
                errors.push(`${file}:${lineNo}: "${token}" is no panel.xml key of the pinned code (add it to the allow list with a reason if the page must name it)`);
            }
        }
    };

    const lines = text.split(/\r?\n/);
    let fence = null; // {marker, language, title, start, body: string[]}
    lines.forEach((line, index) => {
        const lineNo = index + 1;
        for (const [name] of line.matchAll(NAME_TOKEN)) {
            if (!known_(name)) {
                errors.push(`${file}:${lineNo}: "${name}" is no name of the pinned code (add it to the allow list with a reason if the page must name it)`);
            }
        }
        for (const [name] of line.matchAll(BARE_EVENT)) {
            if (!known.bareEvents.has(name) && !known.allowed.has(name)) {
                errors.push(`${file}:${lineNo}: "${name}" is no H event of the pinned code (add it to the allow list with a reason if the page must name it)`);
            }
        }
        const opening = FENCE.exec(line);
        if (fence === null) {
            if (opening !== null) {
                const info = opening[2].trim();
                fence = {
                    marker: opening[1], language: info.split(/\s+/)[0] ?? "", start: lineNo, body: [],
                    title: /title=(?:"([^"]*)"|'([^']*)')/.exec(info)?.slice(1).find(t => t !== undefined) ?? null,
                };
                return;
            }
            for (const [, , code] of line.matchAll(INLINE_CODE)) {
                checkKeyTokens(code, lineNo);
            }
            return;
        }
        if (opening !== null && opening[1][0] === fence.marker[0] && opening[1].length >= fence.marker.length && opening[2].trim() === "") {
            if (isPanelXmlBlock(fence)) {
                errors.push(...checkXmlBlock(file, fence.start, fence.body.join("\n"), known, knownPath));
            }
            fence = null;
            return;
        }
        fence.body.push(line);
        if (!XML_LANGUAGES.includes(fence.language)) checkKeyTokens(line, lineNo);
    });
    if (fence !== null) errors.push(`${file}:${fence.start}: the code block is never closed`);
    return errors;
}

/** A block that may show panel.xml: its language says markup and it has an element, and its title does not name another file. */
function isPanelXmlBlock(fence) {
    if (!XML_LANGUAGES.includes(fence.language) || !/<[A-Za-z]/.test(fence.body.join("\n"))) return false;
    const files = fence.title?.match(FILE_IN_TITLE) ?? [];
    return files.length === 0 || files.some(f => f === "panel.xml");
}

function checkXmlBlock(file, start, body, known, knownPath) {
    let elements;
    try {
        elements = xmlElements(body);
    } catch (e) {
        return [`${file}:${start}: the XML block cannot be read (${e.message})`];
    }
    const errors = [];
    const parentsAndKeys = [...known.keys, ...known.parents];
    for (const element of elements) {
        const inside = pathInInstrument(element.path);
        const atInstrument = element.path.includes("Instrument");
        // The wrappers of the file are no keys
        if (["Instrument", "PlaneHTMLConfig"].includes(element.path.at(-1))) continue;
        const dotted = (inside ?? element.path).join(".");
        const line = start + element.line;
        if (dotted === "Name") continue;
        // A fragment has no <Instrument>: it matches where a key path ends
        const ok = knownPath(dotted) || (!atInstrument && parentsAndKeys.some(p => p === dotted || p.endsWith(`.${dotted}`)));
        if (!ok) {
            errors.push(`${file}:${line}: the element ${dotted} is no panel.xml key of the pinned code (add it to the allow list with a reason if the page must show it)`);
        }
    }
    return errors;
}

/** All .md and .mdx files below `dir`, sorted. */
export function pagesBelow(dir) {
    const walk = (d) => readdirSync(d).flatMap(name => {
        const full = join(d, name);
        if (statSync(full).isDirectory()) return walk(full);
        return /\.mdx?$/.test(name) ? [full] : [];
    });
    return walk(dir).sort();
}

/**
 * The text fields of the annotations file, which the tables show on the pages, under the same rules as a page. Key tokens
 * are looked for anywhere in a field, not only in code formatting: the table shows it as plain text.
 * @param {any} annotations The parsed annotations file
 * @returns {string[]}
 */
export function checkAnnotationText(annotations, known) {
    const errors = [];
    for (const [section, entries] of Object.entries(annotations ?? {})) {
        for (const [name, entry] of Object.entries(entries ?? {})) {
            for (const [field, value] of Object.entries(entry ?? {})) {
                if (typeof value === "string") {
                    errors.push(...checkPage(`annotations.json ${section}.${name}.${field}`, `\`${value.replace(/`/g, "'")}\``, known).map(e => e.replace(":1: ", ": ")));
                }
            }
        }
    }
    return errors;
}

/** @returns {{pages: number, errors: string[]}} */
export function checkPages(dir, root, known) {
    const pages = pagesBelow(dir);
    const errors = pages.flatMap(page => checkPage(relative(root, page).split("\\").join("/"), readFileSync(page, "utf8"), known));
    return {pages: pages.length, errors};
}
