// The name check of the aircraft developer pages, run before every `astro build` (npm run build) and on its own
// (npm run check-developer-names). See shared/generator/developer/nameCheck.mjs for what it checks and README.md for the allow list.
import {existsSync, readFileSync} from "node:fs";
import {join, relative} from "node:path";
import {readGenerated} from "../../shared/generator/developer/listFiles.mjs";
import {checkAnnotationText, checkPages, knownNames} from "../../shared/generator/developer/nameCheck.mjs";
import {checkSectionPages} from "../../shared/generator/developer/developerSections.mjs";
import {checkPanelKeySections} from "../../shared/generator/developer/panelKeySections.mjs";
import {ALLOWLIST_FILE, ANNOTATIONS_FILE, GENERATED, PAGES, PREFIX, SITE} from "./lib/developerFiles.mjs";

try {
    const lists = readGenerated(GENERATED);
    const known = knownNames(lists, existsSync(ALLOWLIST_FILE) ? JSON.parse(readFileSync(ALLOWLIST_FILE, "utf8")) : [], {prefix: PREFIX, otherPrefixes: []});
    const {pages, errors} = existsSync(PAGES) ? checkPages(PAGES, SITE, known) : {pages: 0, errors: []};
    // The tables show the text of the annotations on the pages, so it is hand-written text of the section too
    if (existsSync(ANNOTATIONS_FILE)) {
        errors.push(...checkAnnotationText(JSON.parse(readFileSync(ANNOTATIONS_FILE, "utf8")), known));
    }
    // The key sections of the panel.xml page are written by hand and held to the generated list
    const panelXmlPage = join(PAGES, "panel-xml.mdx");
    if (existsSync(panelXmlPage)) {
        errors.push(...checkPanelKeySections(relative(SITE, panelXmlPage).split("\\").join("/"), readFileSync(panelXmlPage, "utf8"), lists.panelKeys));
    }
    // The H event and LVar sections of the Controls and Variables pages are written by hand too; a page not yet written is skipped
    const sections = checkSectionPages(PAGES, SITE, lists, PREFIX, existsSync, path => readFileSync(path, "utf8"));
    errors.push(...sections.errors);
    const notes = sections.notes;
    for (const note of notes) console.log(`Name check: ${note}`);
    if (errors.length > 0) {
        console.error(`${errors.join("\n")}\nThe name check found ${errors.length} problem(s) in the aircraft developer pages.`);
        process.exit(1);
    }
    console.log(`Name check: ${pages} aircraft developer page(s), every name known, annotations included, panel.xml key sections and the H event and LVar sections as generated`);
} catch (e) {
    console.error(`check-developer-names: ${e.message}`);
    process.exit(1);
}
