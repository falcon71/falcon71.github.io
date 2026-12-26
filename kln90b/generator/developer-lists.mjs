// The developer lists of the aircraft developer section: the H events, the LVars, the SimVars and K events the unit
// writes, the SimVars it reads and the panel.xml keys, read from the pinned kln90b with the TypeScript of the submodule.
//
//   npm run developer-lists                  writes src/data/developers/generated/ and checks the annotations
//   npm run developer-lists -- --add-annotations   first adds an empty entry to annotations.json for each new name
//   npm run developer-lists -- --list-unannotated  names the entries whose "meaning" is still empty
//   npm run -s developer-lists -- --tag v2.2.0     prints the lists at a release tag and writes nothing
//   (add --no-ports to leave the ports and the gating out, to diff a release before 2.3.0 with a later one)
//
// The site build reads only the generated files and the annotations, never the submodule. See README.md.
import {existsSync, readFileSync, writeFileSync} from "node:fs";
import {join} from "node:path";
import {checkVendor, gatherVendorState} from "../../shared/generator/vendorCheck.mjs";
import {addMissingEntries, checkAnnotations, generatedNames} from "../../shared/generator/developer/annotations.mjs";
import {formatLists, writeGenerated} from "../../shared/generator/developer/listFiles.mjs";
import {buildLists} from "./lib/developerLists.mjs";
import {ANNOTATIONS_FILE, GENERATED} from "./lib/developerFiles.mjs";
import {directorySource, gitSource} from "./lib/source.mjs";

const REPO = join(import.meta.dirname, "..", "..");
const SUBMODULE = {repo: REPO, path: "vendor/kln90b"};
const VENDOR = join(REPO, "vendor", "kln90b");

const args = process.argv.slice(2);
const flags = {tag: null, addAnnotations: false, listUnannotated: false, noPorts: false};
for (let i = 0; i < args.length; i++) {
    if (args[i] === "--tag" && i + 1 < args.length) flags.tag = args[++i];
    else if (args[i] === "--add-annotations") flags.addAnnotations = true;
    else if (args[i] === "--list-unannotated") flags.listUnannotated = true;
    else if (args[i] === "--no-ports") flags.noPorts = true;
    else fail(`Unknown argument "${args[i]}". Known: --tag <tag>, --no-ports, --add-annotations, --list-unannotated`);
}
if (flags.tag !== null && (flags.addAnnotations || flags.listUnannotated)) {
    fail("--tag prints the lists of a release and checks no annotations: it takes only --no-ports besides");
}
if (flags.tag === null && flags.noPorts) {
    fail("--no-ports is for --tag");
}

function fail(message) {
    console.error(message);
    process.exit(1);
}

try {
    if (flags.tag !== null) {
        // A tag is read with git show, so the working tree of the submodule may be anywhere
        process.stdout.write(formatLists(buildLists(gitSource(VENDOR, flags.tag), {ports: !flags.noPorts}).lists));
    } else {
        run();
    }
} catch (e) {
    fail(`developer-lists: ${e.message}`);
}

function run() {
    const problem = checkVendor(gatherVendorState(SUBMODULE), SUBMODULE);
    if (problem !== null) fail(problem);
    const {lists, panelXml} = buildLists(directorySource(VENDOR));
    writeGenerated(lists, panelXml, GENERATED);
    console.log(`Wrote ${Object.entries(lists).map(([name, list]) => `${list.length} ${name}`).join(", ")} and the copy of cfg/panel.xml`);

    const names = generatedNames(lists);
    let annotations = existsSync(ANNOTATIONS_FILE) ? JSON.parse(readFileSync(ANNOTATIONS_FILE, "utf8")) : {};
    if (flags.addAnnotations) {
        annotations = addMissingEntries(names, annotations);
        writeFileSync(ANNOTATIONS_FILE, `${JSON.stringify(annotations, null, 2)}\n`);
        console.log("Added the missing entries to annotations.json");
    }
    const {errors, unannotated} = checkAnnotations(names, annotations);
    const total = Object.values(names).reduce((sum, list) => sum + list.length, 0);
    console.log(`Annotations: ${total - unannotated.length} of ${total} entries have a meaning, ${unannotated.length} are empty${flags.listUnannotated ? ":" : " (--list-unannotated names them)"}`);
    if (flags.listUnannotated) {
        for (const {section, name} of unannotated) console.log(`  ${section}: ${name}`);
    }
    if (errors.length > 0) {
        fail(`${errors.join("\n")}\n${errors.length} problem(s) in the annotations. The generated files are written; annotations.json is not changed by this check.`);
    }
}
