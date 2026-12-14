// Writes the two downloadable hardware files of the External hardware page from the public events of kln90b's
// HEvents.ts: public/downloads/KLN90B-SPADneXt-Events.xml and public/downloads/myevents.txt.
// The events are read by lib/hevents.mjs, which the developer lists use too, so that the files and the Controls page
// agree. The site build reads only the two files; run this script (npm run hardware-files) whenever the pin moves.
import {mkdirSync, readFileSync, writeFileSync} from "node:fs";
import {dirname, join} from "node:path";
import {fileURLToPath} from "node:url";
import {extractHEvents, publicHEvents} from "./lib/hevents.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = join(root, "..", "vendor", "kln90b", "kln90b", "HEvents.ts");
const outDir = join(root, "public", "downloads");

const events = publicHEvents(extractHEvents(readFileSync(source, "utf8"), source)).map(e => e.name);

const xml = [
    '<?xml version="1.0" encoding="utf-8"?>',
    '<CustomClientEvents xmlns:xsd="http://www.w3.org/2001/XMLSchema" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">',
    ...events.map(e => `  <CustomClientEvent Name="${e}" EventID="H:${e}" />`),
    "</CustomClientEvents>",
    "",
].join("\n");
const txt = events.map(e => `${e}#(>H:${e})`).join("\n") + "\n";

mkdirSync(outDir, {recursive: true});
writeFileSync(join(outDir, "KLN90B-SPADneXt-Events.xml"), xml);
writeFileSync(join(outDir, "myevents.txt"), txt);
console.log(`Wrote ${events.length} events to ${outDir}`);
