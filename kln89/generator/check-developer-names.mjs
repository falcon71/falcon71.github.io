// The name check of the aircraft developer pages, run before every `astro build` (npm run build) and on its own
// (npm run check-developer-names). See lib/developerPages.mjs for what it checks and README.md for the allow list.
import {readFileSync} from "node:fs";
import {join} from "node:path";
import {readGenerated} from "../../shared/generator/developer/listFiles.mjs";
import {ANNOTATIONS_FILE, DATA, GENERATED, SITE} from "./lib/developerFiles.mjs";
import {checkDeveloperPages} from "./lib/developerPages.mjs";
import {OTHER_PREFIXES, PREFIX} from "./lib/unitNames.mjs";

/** The generated lists of the KLN 90B site, for the page that compares the units. */
const GENERATED_90B = join(SITE, "..", "kln90b", "src", "data", "developers", "generated");
const json = (file) => JSON.parse(readFileSync(file, "utf8"));

try {
    const {pages, errors, notes} = checkDeveloperPages({
        pagesDir: join(SITE, "src", "content", "docs", "developers"),
        site: SITE,
        lists: readGenerated(GENERATED),
        otherLists: readGenerated(GENERATED_90B),
        allowlist: json(join(DATA, "name-allowlist.json")),
        annotations: json(ANNOTATIONS_FILE),
        prefix: PREFIX,
        otherPrefixes: OTHER_PREFIXES,
    });
    for (const note of notes) console.log(`Name check: ${note}`);
    if (errors.length > 0) {
        console.error(`${errors.join("\n")}\nThe name check found ${errors.length} problem(s) in the aircraft developer pages.`);
        process.exit(1);
    }
    console.log(`Name check: ${pages} aircraft developer page(s), every name known, annotations included, and the hand-written sections as generated`);
} catch (e) {
    console.error(`check-developer-names: ${e.message}`);
    process.exit(1);
}
