// Writes the two downloadable hardware files of the External hardware page from the public events of kln90b's
// HEvents.ts: public/downloads/KLN90B-SPADneXt-Events.xml and public/downloads/myevents.txt.
// The events are read by lib/hevents.mjs, which the developer lists use too, so that the files and the Controls page
// agree. The site build reads only the two files; run this script (npm run hardware-files) whenever the pin moves.
import {mkdirSync, readFileSync, writeFileSync} from "node:fs";
import {dirname, join} from "node:path";
import {fileURLToPath} from "node:url";
import {hardwareFiles} from "../../shared/generator/hardwareFiles.mjs";
import {extractHEvents, publicHEvents} from "./lib/hevents.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = join(root, "..", "vendor", "kln90b", "kln90b", "HEvents.ts");
const outDir = join(root, "public", "downloads");

const events = publicHEvents(extractHEvents(readFileSync(source, "utf8"), source)).map(e => e.name);

const {spadNext, fsuipc} = hardwareFiles(events.map(name => ({label: name, name})));

mkdirSync(outDir, {recursive: true});
writeFileSync(join(outDir, "KLN90B-SPADneXt-Events.xml"), spadNext);
writeFileSync(join(outDir, "myevents.txt"), fsuipc);
console.log(`Wrote ${events.length} events to ${outDir}`);
