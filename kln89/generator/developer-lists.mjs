// The developer lists of the aircraft developer section: the H events, the LVars, the SimVars and K events the unit
// writes, the SimVars it reads and the panel.xml keys, read from the pinned submodule with the TypeScript of the submodule.
//
//   npm run developer-lists                  writes src/data/developers/generated/ and checks the annotations
//   npm run developer-lists -- --add-annotations   first adds an empty entry to annotations.json for each new name
//   npm run developer-lists -- --list-unannotated  names the entries whose "meaning" is still empty
//
// The site build reads only the generated files and the annotations, never the submodule. See README.md.
import {existsSync, readFileSync, writeFileSync} from "node:fs";
import {join} from "node:path";
import {addMissingEntries, checkAnnotations, generatedNames} from "../../shared/generator/developer/annotations.mjs";
import {writeGenerated} from "../../shared/generator/developer/listFiles.mjs";
import {checkVendor, gatherVendorState} from "../../shared/generator/vendorCheck.mjs";
import {ANNOTATIONS_FILE, GENERATED} from "./lib/developerFiles.mjs";
import {buildLists} from "./lib/developerLists.mjs";
import {directorySource} from "./lib/source.mjs";

const REPO = join(import.meta.dirname, "..", "..");
const SUBMODULE = {repo: REPO, path: "vendor/kln89"};
const FLAGS = ["--add-annotations", "--list-unannotated"];

const args = process.argv.slice(2);
const unknown = args.find(arg => !FLAGS.includes(arg));
if (unknown !== undefined) fail(`Unknown argument "${unknown}". Known: ${FLAGS.join(", ")}`);
const addAnnotations = args.includes("--add-annotations");
const listUnannotated = args.includes("--list-unannotated");

function fail(message) {
    console.error(message);
    process.exit(1);
}

try {
    run();
} catch (e) {
    fail(`developer-lists: ${e.message}`);
}

function run() {
    const problem = checkVendor(gatherVendorState(SUBMODULE), SUBMODULE);
    if (problem !== null) fail(problem);
    const {lists, panelXml} = buildLists(directorySource(join(REPO, SUBMODULE.path)));
    writeGenerated(lists, panelXml, GENERATED);
    console.log(`Wrote ${Object.entries(lists).map(([name, list]) => `${list.length} ${name}`).join(", ")} and the copy of cfg/panel.xml`);

    const names = generatedNames(lists);
    let annotations = existsSync(ANNOTATIONS_FILE) ? JSON.parse(readFileSync(ANNOTATIONS_FILE, "utf8")) : {};
    if (addAnnotations) {
        annotations = addMissingEntries(names, annotations);
        writeFileSync(ANNOTATIONS_FILE, `${JSON.stringify(annotations, null, 2)}\n`);
        console.log("Added the missing entries to annotations.json");
    }
    const {errors, unannotated} = checkAnnotations(names, annotations);
    const total = Object.values(names).reduce((sum, list) => sum + list.length, 0);
    console.log(`Annotations: ${total - unannotated.length} of ${total} entries have a meaning, ${unannotated.length} are empty${listUnannotated ? ":" : " (--list-unannotated names them)"}`);
    if (listUnannotated) {
        for (const {section, name} of unannotated) console.log(`  ${section}: ${name}`);
    }
    if (errors.length > 0) {
        fail(`${errors.join("\n")}\n${errors.length} problem(s) in the annotations. The generated files are written; annotations.json is not changed by this check.`);
    }
}
