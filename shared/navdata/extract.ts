import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import type {NamedPoint} from '../generator/mapFrame.ts';
import type {AirspaceExtract} from './extract-airspaces.mjs';
import type {CifpExtract} from './extract-cifp.mjs';

export type {AirspaceExtract, CifpExtract};

const NAVDATA = path.dirname(fileURLToPath(import.meta.url));
const EXTRACT_FILE = /^nasr-\d{4}-\d{2}-\d{2}\.json$/;
const CIFP_FILE = /^cifp-\d{4}\.json$/;
const AIRSPACE_FILE = /^airspaces-\d{4}-\d{2}-\d{2}\.json$/;

/** The extract `extract-nasr.mjs` writes; the format is described in `README.md`. */
export interface NavdataExtract {
	cycle: string;
	airports: {
		ident: string; faaId: string; name: string; city: string; lat: number; lon: number; elevationFt: number;
		towered: boolean; heliport: boolean;
		runways: { designation: string; headingTrue: number; lengthFt: number; surface: string; lit: boolean; lat: number; lon: number }[];
		frequencies: { use: string; mhz: number }[];
	}[];
	vors: { ident: string; name: string; type: string; lat: number; lon: number; mhz: number; declinationEast: number; region: string }[];
	ndbs: { ident: string; name: string; lat: number; lon: number; khz: number; region: string }[];
	fixes: { ident: string; lat: number; lon: number; region: string }[];
	centers: { artcc: string; frequencies: number[] }[];
}

let extractCache: NavdataExtract | undefined;

/** The newest `nasr-*.json` of this folder, read once. */
export function loadExtract(): NavdataExtract {
	if (extractCache === undefined) {
		const newest = fs.readdirSync(NAVDATA).filter(f => EXTRACT_FILE.test(f)).sort().pop();
		if (newest === undefined) throw new Error(`no nasr-*.json in ${NAVDATA}; run shared/navdata/extract-nasr.mjs`);
		extractCache = JSON.parse(fs.readFileSync(path.join(NAVDATA, newest), 'utf8')) as NavdataExtract;
	}
	return extractCache;
}

let proceduresCache: CifpExtract | undefined;

/** The newest `cifp-*.json` of this folder, the procedures of the extract's airports, read once. */
export function loadProcedures(): CifpExtract {
	if (proceduresCache === undefined) {
		const newest = fs.readdirSync(NAVDATA).filter(f => CIFP_FILE.test(f)).sort().pop();
		if (newest === undefined) throw new Error(`no cifp-*.json in ${NAVDATA}; run shared/navdata/extract-cifp.mjs`);
		proceduresCache = JSON.parse(fs.readFileSync(path.join(NAVDATA, newest), 'utf8')) as CifpExtract;
	}
	return proceduresCache;
}

let airspacesCache: AirspaceExtract | undefined;

/** The newest `airspaces-*.json` of this folder, the class B and C airspace and the Centers of the extract's regions, read once. */
export function loadAirspaces(): AirspaceExtract {
	if (airspacesCache === undefined) {
		const newest = fs.readdirSync(NAVDATA).filter(f => AIRSPACE_FILE.test(f)).sort().pop();
		if (newest === undefined) throw new Error(`no airspaces-*.json in ${NAVDATA}; run shared/navdata/extract-airspaces.mjs`);
		airspacesCache = JSON.parse(fs.readFileSync(path.join(NAVDATA, newest), 'utf8')) as AirspaceExtract;
	}
	return airspacesCache;
}

/**
 * The position of an airport, VOR, NDB or fix of the extract, by the ident the unit shows (`KSEA`).
 * @throws Error when no place or more than one has the ident
 */
export function place(ident: string): { lat: number; lon: number } {
	return placeIn(loadExtract(), ident);
}

/** `place` in a given extract */
export function placeIn(x: NavdataExtract, ident: string): { lat: number; lon: number } {
	const found = [...x.airports, ...x.vors, ...x.ndbs, ...x.fixes].filter(p => p.ident === ident);
	if (found.length === 0) throw new Error(`no airport, VOR, NDB or fix ${ident} in the navdata extract ${x.cycle}`);
	if (found.length > 1) throw new Error(`${ident} is ambiguous in the navdata extract ${x.cycle}: ${found.length} places have it`);
	return {lat: found[0].lat, lon: found[0].lon};
}

/**
 * The places of the extract by the ident the unit shows, for naming the points the maps draw: the airports first,
 * then the VORs, NDBs and fixes, so that a point that is both an airport and a VOR is named after the airport.
 */
export function pointNamesOf(x: NavdataExtract): NamedPoint[] {
	return [...x.airports, ...x.vors, ...x.ndbs, ...x.fixes].map(p => ({name: p.ident, lat: p.lat, lon: p.lon}));
}
