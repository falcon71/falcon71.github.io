// The developer lists of the unit: the H events, the LVars, the SimVars and K events it writes, the SimVars it reads and
// the panel.xml keys, read from its source. This module alone says what the unit's files, names and prefixes are.
import {checkNoOtherEvents, extractHEvents, publicHEvents} from "./hevents.mjs";
import {extractLVars} from "./lvars.mjs";
import {checkNoOtherReader, extractPanelKeys} from "./panelKeys.mjs";
import {createProject} from "./project.mjs";
import {extractSites, summarizeSites} from "./sites.mjs";

export const UNIT = {
    entry: "kln89/src/KLN89B.tsx",
    aliases: {"@klncore/": "klncore/src/"},
    hEvents: {
        file: "kln89/src/HEvents.ts",
        publicPrefix: "KLN90B_",
        internalPrefix: "KLN89_Internal_",
        prefixFiles: ["kln89/src/LVars.ts"],
    },
    lvars: {file: "kln89/src/LVars.ts", function: "lvarNames", defaultPrefix: "DEFAULT_LVAR_PREFIX"},
    panelKeys: {
        file: "kln89/src/settings/KLN89BPlaneSettings.ts",
        class: "KLN89BPlaneSettingsParser",
        method: "parsePlaneSettings",
        readerClass: "PanelXmlReader",
        readerFile: "klncore/src/settings/PanelXmlReader.ts",
        document: "xmlConfig",
        held: {
            KLN89BPlaneSettingsParser: {getName: "379f7de7d4fa", getHeadingSimVar: "f5165dc55fcd", getNumber: "93e202cfc576", getFullFuel: "cd2f2cdd529a"},
            PanelXmlReader: {getString: "f22ef09fbe14", getNonEmptyString: "af81b20ed670", getBoolean: "082808af9deb", getChoice: "c243cfe2d1db", reject: "de50ae178697", getText: "47e65bc58b8f"},
        },
        sampleFile: "kln89/cfg/panel.xml",
    },
    sites: {
        // The unit's code holds its Interconnect, the core's holds the same object as the ports it is given
        ports: ["this.interconnect", "this.ports"],
        portClass: {file: "kln89/src/Interconnect.ts", class: "Interconnect", choosing: [], gateHash: "ef7cad7b96cf"},
        gate: "gps",
        portFiles: ["kln89/src/Interconnect.ts", "klncore/src/inputs/InputPort.ts"],
        lvars: {file: "kln89/src/LVars.ts", object: "lvars", function: "lvarNames"},
        dynamicNames: {
            "this.options.input.headingSimVar": "Input.HeadingInput",
            "this.settings.input.electricitySimVar": "Input.ElectricitySimVar",
            "this.settings.input.emergencyBattery.electricitySimVar": "Input.EmergencyBattery.ElectricitySimVar",
            "this.settings.input.busVoltageSimVar": "Input.BusVoltageSimVar",
        },
        // Gives an LVar that overrides a key its start value, unless one is set already
        nameFunctions: {seedRuntimeOverride: "klncore/src/settings/RuntimeOverride.ts"},
        sdk: {
            file: "node_modules/@microsoft/msfs-sdk/msfssdk.js",
            known: {
                FacilityLoader: "reads the dates of the simulator's navigation data, nothing of the aircraft",
                GPSSatComputer: "reads the position and the time, which the unit's model of the receiver reads too",
                FlightPathCalculator: "reads the aircraft's speeds and the wind for the turns of the mirrored flight plan, which no aircraft provides",
            },
        },
        // The keyboard of the PC and the time zones
        coherentCalls: ["FOCUS_INPUT_FIELD", "UNFOCUS_INPUT_FIELD", "mousePressOutsideView", "GET_TIMEZONE_INFO"],
        receiverFolder: "klncore/src/gps/",
    },
};

/** The H events with the constant of each, which says what the control is: the names are borrowed from another unit. */
export function readHEvents(source) {
    return extractHEvents(createProject(source).text(UNIT.hEvents.file), UNIT.hEvents, UNIT.hEvents.file);
}

/**
 * @param {import("./source.mjs").Source} source
 * @returns {{lists: {hEvents: {name: string, group: string}[], lvars: object[], simVarsWritten: object[], kEvents: object[],
 * simVarsRead: object[], panelKeys: object[]}, panelXml: Buffer, files: string[]}} The lists, the sample configuration as it
 * is, and the files the unit reaches
 */
export function buildLists(source) {
    const project = createProject(source, UNIT.aliases);
    const files = project.reach(UNIT.entry);

    const hEvents = publicHEvents(readHEvents(source)).map(({name, group}) => ({name, group}));
    checkNoOtherEvents(project, files, UNIT.hEvents);

    const lvars = extractLVars(project, UNIT.lvars);
    const sites = extractSites(project, files, lvars, UNIT.sites);

    if (!sites.some(site => site.receiver)) throw new Error(`No file of ${UNIT.sites.receiverFolder} reads a SimVar; was the folder of the receiver renamed?`);
    const panelKeys = extractPanelKeys(project, project.text(UNIT.panelKeys.sampleFile), UNIT.panelKeys);
    checkNoOtherReader(project, files, UNIT.panelKeys);

    return {
        lists: {hEvents, ...summarizeSites(sites, lvars), panelKeys},
        panelXml: source.bytes(UNIT.panelKeys.sampleFile),
        files: files.map(f => f.fileName),
    };
}
