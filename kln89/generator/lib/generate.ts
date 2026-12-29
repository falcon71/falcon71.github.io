import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import type {Facility} from '@microsoft/msfs-sdk';
import {it} from 'vitest';
import {bootUnit, type HeadlessUnit} from '../../../vendor/kln89/kln89/test/harness/boot';
import {DEFAULT_START} from '../../../vendor/kln89/klncore/testing/sim/clock';
import {coreSimEnv} from '../../../vendor/kln89/klncore/testing/sim/install';
import {serializeScreenFile} from '../../src/lib/screenFile.ts';
import {STATUS_COLUMNS} from '../../src/lib/display.ts';
import {explanationMismatch, fieldIdsOf} from '../../../shared/site/lib/explanations.ts';
import {checkCoverage} from '../../../shared/generator/mapFrame.ts';
import {mapToSvg} from '../../../shared/generator/mapSvg.ts';
import {captureScreen, type CapturedScreen} from './capture.ts';
import {extendToCursor, locateFields, locateMapFields, type FieldDef} from './fields.ts';
import {recordMapElements} from './mapElements.ts';
import {airspacesOf, facilitiesOf, loadAirspaces, loadExtract, loadProcedures, pointNamesOf} from './navdata.ts';
import {isScreenId, screenId} from './paths.ts';
import {decimalYear, declination, screenModel, SCREEN_DEGREE} from '../../../shared/wmm/wmm.ts';

export interface ScreenDescription {
	title: string;
	/** Where and when the unit starts, and what an earlier session stored; default: the harness's start time and seed 1 */
	boot?: {
		position?: {lat: number; lon: number};
		start?: Date;
		seed?: number;
		storage?: Record<string, unknown>;
		panelXml?: string;
		/**
		 * SimVars set before the unit's init, after the ones the harness sets itself (so they win), for values the unit reads
		 * only while it starts: the fuel computer reads NUMBER OF ENGINES when it is built, and the engine-running start takes
		 * the fuel in the tanks
		 */
		simVars?: {name: string; unit: string; value: number | boolean | string}[];
	};
	/**
	 * Facilities that only this screen has, next to those of the extract, for a case no place of the extract shows. A
	 * function, because the SDK's globals exist only once the harness has set them up.
	 */
	extraFacilities?: () => Facility[];
	/**
	 * Lets the status column flash its message prompt on this screen, which is otherwise an error: a message is unread
	 * then, and a pilot would have read it. Answer it in the steps instead, with `answerMessages(u)` after whatever raised
	 * it. Only a screen that shows the message prompt needs this, and its steps stage a real message for it.
	 */
	keepMessages?: boolean;
	/** Brings the unit to the page, from the unit as the boot left it at NAV 1 */
	steps?: (unit: HeadlessUnit) => Promise<void>;
	fields: FieldDef[];
}

/** The storage prefix of the user settings of the harness's aircraft (ATC MODEL `TEST`) */
const SETTING_PREFIX = 'KLN89.TEST.profile_1.';

/** The key of a user setting in `boot.storage`: `setting('nav4Apt')` is `KLN89.TEST.profile_1.nav4Apt` */
export function setting(name: string): string {
	return SETTING_PREFIX + name;
}

/** The message prompt of the status column, a glyph of two cells, in reverse video (StatusColumn.tsx) */
const MESSAGE_PROMPT = '\uE014\uE015';
/** The look of reverse video that goes dark on the dark tick: the prompt of an unread message */
const FLASHING_REVERSE = 'i';
const MAP_FILE = 'map.svg';

/**
 * The user settings a screen starts with: the airspace alert off, and the screen's own `storage` wins. The alert is on
 * by default and would flash its message over any screen that stands in or near an airspace. The harness stores the
 * last position at the boot position itself, so the unit raises no message about a moved position.
 */
function screenStorage(own?: Record<string, unknown>): Record<string, unknown> {
	return {[setting('airspaceAlertEnabled')]: false, ...own};
}

/** Whether the status column flashes its message prompt: a message is unread */
export function messageUnread(capture: CapturedScreen): boolean {
	return capture.text.some((row, r) => {
		const at = row.slice(0, STATUS_COLUMNS).indexOf(MESSAGE_PROMPT);
		return at >= 0 && capture.mask[r][at] === FLASHING_REVERSE && capture.mask[r][at + 1] === FLASHING_REVERSE;
	});
}

/** The dots of the map as checkCoverage reads them: one line of `#` and `.` per row */
const blocksOf = (rows: string[]) => rows.join('\n') + '\n';

async function generate(dir: string, id: string, d: ScreenDescription): Promise<void> {
	if (!isScreenId(id)) throw new Error('every folder name of the id must match [a-z0-9-]+');
	const extract = loadExtract();
	// The sim's magnetic variation, which the unit asks for through Facilities.getMagVar: the World Magnetic Model at the
	// start date, at every position. The harness installs the hook once per test file and resets it in no test, so every
	// screen sets it here, before the boot, from its own start date.
	const year = decimalYear(d.boot?.start ?? DEFAULT_START);
	coreSimEnv().magvar = (lat, lon) => declination(screenModel(), lat, lon, year, 0, SCREEN_DEGREE);
	const {simVars, ...boot} = d.boot ?? {};
	const unit = await bootUnit({
		...boot,
		beforeInit: () => {
			for (const v of simVars ?? []) coreSimEnv().sim.set(v.name, v.unit, v.value);
		},
		storage: screenStorage(d.boot?.storage), engineRunning: true, almanac: true,
		facilities: [...facilitiesOf(extract, loadProcedures()), ...d.extraFacilities?.() ?? []], airspaces: airspacesOf(loadAirspaces(), extract),
	});
	// The receiver's forced fix of the engine-running start, as poweredUnit waits for it
	await unit.ticks();
	// From the steps on, so that the first frame the map draws when its page opens is recorded
	const recorder = recordMapElements(pointNamesOf(extract));
	let capture: CapturedScreen;
	try {
		await d.steps?.(unit);
		capture = await captureScreen(unit, recorder);
	} finally {
		recorder.stop();
	}
	if (!d.keepMessages && messageUnread(capture)) {
		throw new Error('a message is unread (the status column flashes its message prompt): answer it in the steps, '
			+ 'after whatever raised it, with `await answerMessages(u)`, or set keepMessages for a screen that shows the prompt');
	}
	let fields: ReturnType<typeof locateFields>;
	try {
		fields = locateFields(capture, d.fields);
	} catch (e) {
		// A locator that finds nothing is fixed against what the unit shows: the error carries the captured text
		const rows = capture.text.map(row => `|${row}|`);
		const map = capture.map === null ? [] : ['The shifted grid of the map:', ...capture.map.text.map(row => `|${row}|`)];
		throw new Error([(e as Error).message, 'The captured screen:', ...rows, ...map].join('\n'));
	}
	// What the cursor marks opens the field it marks, wherever the pilot points at it
	extendToCursor(fields, capture);
	let svg: string | null = null;
	const mapFields = locateMapFields(d.fields, capture.map?.elements ?? null);
	if (capture.map !== null) {
		const {rows, elements} = capture.map;
		try {
			checkCoverage(blocksOf(rows), elements);
		} catch (e) {
			throw new Error(`map: ${(e as Error).message}`);
		}
		svg = mapToSvg(rows[0].length, rows.length,
			elements.map((e, i) => ({field: mapFields.owners[i], draw: e.draw, pixels: e.pixels})), 'round');
	}

	const mdxFile = path.join(dir, 'fields.mdx');
	const ids = d.fields.map(f => f.id);
	const explained = fs.existsSync(mdxFile);
	// A screen that no page shows with its fields (the drawing of the unit on the home page) has none and needs no file
	if (!explained && ids.length > 0) throw new Error(`${mdxFile} is missing; it needs a <Field> for: ${ids.join(', ')}`);
	const mismatch = explanationMismatch(ids, explained ? fieldIdsOf(fs.readFileSync(mdxFile, 'utf8')) : []);
	if (mismatch !== null) throw new Error(mismatch);

	const file = serializeScreenFile({
		title: d.title, text: capture.text, mask: capture.mask, pageBar: capture.pageBar,
		map: capture.map === null ? null : {text: capture.map.text, mask: capture.map.mask},
		fields, mapFields: mapFields.ids,
	});
	fs.writeFileSync(path.join(dir, 'screen.txt'), file);
	// A map file of an earlier run that this run did not write is stale
	const mapFile = path.join(dir, MAP_FILE);
	if (svg !== null) fs.writeFileSync(mapFile, svg);
	else fs.rmSync(mapFile, {force: true});
}

/**
 * Boots the unit with the engine running, brings it to the page, captures one blink cycle and writes `screen.txt` into
 * `dir`, and with NAV 4's map `map.svg` next to it.
 * @throws Error `screen <id>: ...` for anything that stops the screen from being generated; the files are written only
 * after every check has passed, among them that every element drawn on the map belongs to one map field. The id of the
 * screen is its path below `screens/` (`pages/nav/nav-1`); a folder elsewhere is named by its basename.
 */
export async function generateScreen(dir: string, d: ScreenDescription): Promise<void> {
	const id = screenId(dir);
	try {
		await generate(dir, id, d);
	} catch (e) {
		throw new Error(`screen ${id}: ${(e as Error).message}`, {cause: e});
	}
}

/** Registers the test that generates the screen of the folder that contains the module at `moduleUrl` (`import.meta.url`). */
export function defineScreen(moduleUrl: string, d: ScreenDescription): void {
	const dir = path.dirname(fileURLToPath(moduleUrl));
	it(screenId(dir), () => generateScreen(dir, d), 300_000);
}
