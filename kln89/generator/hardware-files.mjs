// Writes the two downloadable hardware files of the External hardware page from the public events of the unit's
// HEvents.ts: public/downloads/KLN89-SPADneXt-Events.xml and public/downloads/myevents.txt.
// The events are read by readHEvents, which the developer lists use too, so that the files and the Controls page agree.
// The names of the events are borrowed and do not say what the control is, so the tools list each event by the name of
// its constant, which does (EVT_OBS becomes KLN89_OBS). kln90b#595 gives the unit names of its own; list those then.
// The site build reads only the two files; run this script (npm run hardware-files) whenever the pin moves.
import {mkdirSync, writeFileSync} from "node:fs";
import {join} from "node:path";
import {hardwareFiles} from "../../shared/generator/hardwareFiles.mjs";
import {readHEvents} from "./lib/developerLists.mjs";
import {publicHEvents} from "./lib/hevents.mjs";
import {directorySource} from "./lib/source.mjs";

const root = join(import.meta.dirname, "..");
const outDir = join(root, "public", "downloads");

const events = publicHEvents(readHEvents(directorySource(join(root, "..", "vendor", "kln89"))))
    .map(({constant, name}) => ({label: constant.replace(/^EVT_/, "KLN89_"), name}));
const {spadNext, fsuipc} = hardwareFiles(events);

mkdirSync(outDir, {recursive: true});
writeFileSync(join(outDir, "KLN89-SPADneXt-Events.xml"), spadNext);
writeFileSync(join(outDir, "myevents.txt"), fsuipc);
console.log(`Wrote ${events.length} events to ${outDir}`);
