// The checks of the aircraft developer pages of this site: the name check, the key sections of the panel.xml page and the
// H event and LVar sections (shared/generator/developer/). One page differs: developers/differences.mdx compares the KLN 89
// with the KLN 90B, so it may also name what only the KLN 90B has. Every other page and the annotations are held to the KLN 89's
// names alone, and there a word in code formatting (in the annotations any word) that is a key only the KLN 90B has is
// refused as well: `VFROnly` has no dotted form that the name check would see.
import {existsSync, readFileSync} from "node:fs";
import {join, relative} from "node:path";
import {checkSectionPages} from "../../../shared/generator/developer/developerSections.mjs";
import {checkAnnotationText, checkPage, knownNames, pagesBelow} from "../../../shared/generator/developer/nameCheck.mjs";
import {checkPanelKeySections} from "../../../shared/generator/developer/panelKeySections.mjs";

/** The page that compares the two units. */
export const DIFFERENCES_PAGE = "differences.mdx";

/**
 * @param {object} section
 * @param {string} section.pagesDir The folder of the developer pages
 * @param {string} section.site The site folder, which the file names in the messages are relative to
 * @param {any} section.lists The generated lists of the KLN 89
 * @param {any} section.otherLists The generated lists of the KLN 90B, for the page that compares the units
 * @param {{name: string, reason: string}[]} section.allowlist
 * @param {any} section.annotations The parsed annotations file
 * @param {string} section.prefix
 * @param {string[]} section.otherPrefixes
 * @returns {{pages: number, errors: string[], notes: string[]}}
 */
export function checkDeveloperPages({pagesDir, site, lists, otherLists, allowlist, annotations, prefix, otherPrefixes}) {
    const misnamed = [...lists.hEvents.map(e => e.name), ...lists.lvars.map(e => e.name)].find(name => !name.replace(/^L:/, "").startsWith(prefix));
    if (misnamed !== undefined) {
        throw new Error(`The generated name "${misnamed}" does not start with the prefix "${prefix}"; change PREFIX in lib/unitNames.mjs`);
    }
    const prefixes = {prefix, otherPrefixes};
    const knownOfBoth = knownNames({
        hEvents: [...lists.hEvents, ...otherLists.hEvents],
        lvars: [...lists.lvars, ...otherLists.lvars],
        panelKeys: [...lists.panelKeys, ...otherLists.panelKeys],
    }, allowlist, prefixes);
    const known = {
        ...knownNames(lists, allowlist, prefixes),
        lastElements: knownOfBoth.lastElements, // so that a path only the KLN 90B has looks like a key
        foreignKeys: foreignKeys(lists.panelKeys, otherLists.panelKeys),
    };
    const nameOf = path => relative(site, path).split("\\").join("/");
    const read = path => readFileSync(path, "utf8");

    const pages = pagesBelow(pagesDir);
    const errors = pages.flatMap(page =>
        checkPage(nameOf(page), read(page), page === join(pagesDir, DIFFERENCES_PAGE) ? knownOfBoth : known));
    // The tables show the text of the annotations on the pages, so it is hand-written text of the section too
    errors.push(...checkAnnotationText(annotations, known));

    const notes = [];
    const panelXmlPage = join(pagesDir, "panel-xml.mdx");
    if (existsSync(panelXmlPage)) {
        errors.push(...checkPanelKeySections(nameOf(panelXmlPage), read(panelXmlPage), lists.panelKeys));
    } else {
        notes.push("panel-xml.mdx does not exist yet, its sections are not checked");
    }
    const sections = checkSectionPages(pagesDir, site, lists, prefix, existsSync, read);
    errors.push(...sections.errors);
    notes.push(...sections.notes);
    return {pages: pages.length, errors, notes};
}

/** The keys only the other unit has, each by its path and its last element, without the words that are elements of an own key. */
function foreignKeys(own, others) {
    const elements = new Set(own.flatMap(key => key.path.split(".")));
    return new Set(others.flatMap(key => [key.path, key.path.split(".").at(-1)]).filter(word => !elements.has(word)));
}
