// The developer lists of kln90b: the H events, the LVars, the SimVars and K events the unit writes, the SimVars it reads
// and the panel.xml keys, read from kln90b's source. The scripts around it write them to the data folder of the site
// (developer-lists.mjs) or print them for a release tag.
import {extractHEvents, publicHEvents} from "./hevents.mjs";
import {extractLVars} from "./lvars.mjs";
import {extractPanelKeys} from "./panelKeys.mjs";
import {extractSites, interconnectPorts, PORT_IMPLEMENTATION, summarizeSites} from "./sites.mjs";

export const HEVENTS_FILE = "kln90b/HEvents.ts";
export const LVARS_FILE = "kln90b/LVars.ts";
export const SETTINGS_FILE = "kln90b/settings/KLN90BPlaneSettings.ts";
export const SAMPLE_FILE = "cfg/panel.xml";

/**
 * @param {import("./source.mjs").Source} source
 * @param {{ports?: boolean}} [options] `ports: false` leaves the ports and the gating out of the lists (`--no-ports`)
 * @returns {{lists: {hEvents: {name: string, group: string}[], lvars: object[], simVarsWritten: object[], kEvents: object[],
 * simVarsRead: object[], panelKeys: object[]}, panelXml: Buffer}} The lists and the sample configuration as it is.
 */
export function buildLists(source, {ports: withPorts = true} = {}) {
    const text = (path) => {
        const bytes = source.bytes(path);
        if (bytes === null) throw new Error(`${path} does not exist in ${source.description}`);
        return bytes.toString("utf8");
    };

    const hEvents = publicHEvents(extractHEvents(text(HEVENTS_FILE), HEVENTS_FILE)).map(({name, group}) => ({name, group}));
    const lvars = extractLVars(text(LVARS_FILE), LVARS_FILE);
    const panelXml = source.bytes(SAMPLE_FILE);
    if (panelXml === null) throw new Error(`${SAMPLE_FILE} does not exist in ${source.description}`);
    const panelKeys = extractPanelKeys(text(SETTINGS_FILE), panelXml.toString("utf8"), SETTINGS_FILE);

    // Releases before the Interconnect have no ports: their sites are direct SimVar calls
    const hasInterconnect = source.bytes(PORT_IMPLEMENTATION) !== null;
    const ports = hasInterconnect ? interconnectPorts(text(PORT_IMPLEMENTATION)) : new Set();
    const files = source.paths().map(path => ({path, text: text(path)}));
    const summary = summarizeSites(extractSites(files, lvars, ports), lvars, {withPorts: hasInterconnect && withPorts});

    return {lists: {hEvents, ...summary, panelKeys}, panelXml};
}
