import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {afterEach, describe, expect, it} from 'vitest';
import {generateScreen, messageUnread, setting, type ScreenDescription} from '../lib/generate.ts';
import {answerMessages, courseDeg, flyAircraft, wait} from '../api.ts';
import {facility, place} from '../lib/navdata.ts';
import {savedFlightplan} from '../../../vendor/kln89/kln89/test/harness/flightplan';
import {CALC_TICK} from '../../../vendor/kln89/kln89/test/harness/nearest';
import {MapPixelContext} from '../../../vendor/kln89/klncore/src/map/MapDrawContext';
import {ADJUST_COURSE_DELAY} from '../../../vendor/kln89/kln89/src/data/ModeMessages';
import {DEFAULT_START} from '../../../vendor/kln89/klncore/testing/sim/clock';
import {explanationMismatch} from '../../../shared/site/lib/explanations.ts';
import {decimalYear, declination, screenModel, SCREEN_DEGREE} from '../../../shared/wmm/wmm.ts';
import {parseScreenFile} from '../../src/lib/screenFile.ts';
import type {CapturedScreen} from '../lib/capture.ts';

const FIXTURE = path.join(import.meta.dirname, 'fixtures', 'nav-1-smoke');
const temps: string[] = [];

/** A copy of the fixture folder as `<temp>/nav-1-smoke`, so that the folder name is a valid screen id. */
function copyFixture(fieldsMdx?: string): string {
	const root = fs.mkdtempSync(path.join(os.tmpdir(), 'kln89-screen-'));
	temps.push(root);
	const dir = path.join(root, 'nav-1-smoke');
	fs.cpSync(FIXTURE, dir, {recursive: true});
	if (fieldsMdx !== undefined) fs.writeFileSync(path.join(dir, 'fields.mdx'), fieldsMdx);
	return dir;
}

afterEach(() => {
	for (const t of temps.splice(0)) fs.rmSync(t, {recursive: true, force: true});
});

const read = (dir: string) => parseScreenFile(fs.readFileSync(path.join(dir, 'screen.txt'), 'utf8'));

/** NAV 1, the page the unit shows after the boot */
function nav1(overrides: Partial<ScreenDescription> = {}): ScreenDescription {
	return {
		title: 'Lorem ipsum', boot: {position: {lat: 47.45, lon: -122.31}},
		fields: [{id: 'page', find: {re: /NAV 1/, area: 'S'}}, {id: 'dis', find: {area: 'S', row: 0}}],
		...overrides,
	};
}

/** The message prompt of the status column, a glyph of two cells (StatusColumn.tsx) */
const MESSAGE_PROMPT = '\uE014\uE015';

const HALFWAY = {lat: (place('KPDX').lat + place('KSEA').lat) / 2, lon: (place('KPDX').lon + place('KSEA').lon) / 2};
// FPL 0 is active from the boot, and once the aircraft flies, the unit asks for the course of the indicator, which it
// reads and which stands at 0, when that course has been off the leg's for ADJUST_COURSE_DELAY
const PLAN = {boot: {position: HALFWAY, storage: savedFlightplan(0, [facility('KPDX'), facility('KSEA')])}};
const waitForCourseMessage = async () => {
	flyAircraft({...HALFWAY, altitudeFt: 5000, groundspeedKt: 120, trackTrue: courseDeg(HALFWAY, place('KSEA'))});
	await wait(ADJUST_COURSE_DELAY + 2000);
};

describe('setting', () => {
	it('names the key of a user setting in the storage', () => {
		expect(setting('nav4Apt')).toBe('KLN89.TEST.profile_1.nav4Apt');
	});
});

describe('generateScreen', () => {
	it('writes the screen file of a page, with its fields', async () => {
		const dir = copyFixture();
		await generateScreen(dir, nav1());
		const file = read(dir);
		expect(file.title).toBe('Lorem ipsum');
		expect(file.text[3].slice(0, 6)).toBe('NAV 1 ');
		expect(file.text[0].slice(0, 6)).toBe('--.-nm');
		expect(file.pageBar).toBe(91);
		expect(file.map).toBe(null);
		expect([...file.fields.keys()]).toEqual(['page', 'dis']);
		expect(file.fields.get('page')).toEqual([{grid: 'text', row: 3, from: 0, to: 5}]);
		expect(file.fields.get('dis')).toEqual([{grid: 'text', row: 0, from: 0, to: 6}]);
		expect(file.mapFields).toEqual([]);
		expect(fs.existsSync(path.join(dir, 'map.svg'))).toBe(false);
	});

	it('starts the unit with the airspace alert off', async () => {
		const dir = copyFixture();
		let alert: unknown;
		await generateScreen(dir, nav1({
			steps: async u => {
				alert = u.storage()[setting('airspaceAlertEnabled')];
			},
		}));
		expect(alert).toBe(false);
	});

	it('lets the storage of the screen win over its own defaults', async () => {
		const dir = copyFixture();
		let alert: unknown;
		await generateScreen(dir, nav1({
			boot: {position: {lat: 47.45, lon: -122.31}, storage: {[setting('airspaceAlertEnabled')]: true}},
			steps: async u => {
				alert = u.storage()[setting('airspaceAlertEnabled')];
			},
		}));
		expect(alert).toBe(true);
	});

	it('rejects a missing fields.mdx and lists the ids it needs', async () => {
		const dir = copyFixture();
		fs.rmSync(path.join(dir, 'fields.mdx'));
		const mdx = path.join(dir, 'fields.mdx');
		await expect(generateScreen(dir, nav1())).rejects.toThrow(
			`screen nav-1-smoke: ${mdx} is missing; it needs a <Field> for: page, dis`);
		expect(fs.existsSync(path.join(dir, 'screen.txt'))).toBe(false);
	});

	it('generates a screen without fields that has no fields.mdx, and on NAV 4 still wants a field for the map', async () => {
		const dir = copyFixture();
		fs.rmSync(path.join(dir, 'fields.mdx'));
		await generateScreen(dir, nav1({fields: []}));
		expect(read(dir).text[3].slice(0, 6)).toBe('NAV 1 ');
		expect(read(dir).fields.size).toBe(0);
		fs.rmSync(path.join(dir, 'screen.txt'));
		await expect(generateScreen(dir, nav1({
			fields: [], steps: async u => {
				u.panel.inner(3);
				await u.ticks(2 * CALC_TICK);
			},
		}))).rejects.toThrow('belongs to no field');
		expect(fs.existsSync(path.join(dir, 'screen.txt'))).toBe(false);
	});

	it('rejects the explanations of a screen without fields', async () => {
		const dir = copyFixture();
		await expect(generateScreen(dir, nav1({fields: []}))).rejects.toThrow('no field: page, dis');
		expect(fs.existsSync(path.join(dir, 'screen.txt'))).toBe(false);
	});

	it('rejects explanations that differ from the fields, with the text of explanationMismatch', async () => {
		const dir = copyFixture('<Field id="page" title="Lorem ipsum">x</Field>\n<Field id="gs" title="Lorem ipsum">x</Field>');
		await expect(generateScreen(dir, nav1())).rejects.toThrow(
			`screen nav-1-smoke: ${explanationMismatch(['page', 'dis'], ['page', 'gs'])}`);
		expect(fs.existsSync(path.join(dir, 'screen.txt'))).toBe(false);
	});

	it('names the field that matches nothing and shows the captured screen, every row between bars', async () => {
		const dir = copyFixture();
		const d = nav1({fields: [{id: 'page', find: {re: /NAV 1/, area: 'S'}}, {id: 'dis', find: /NOWHERE/}]});
		await expect(generateScreen(dir, d)).rejects.toThrow(
			/^screen nav-1-smoke: field dis: \/NOWHERE\/ matches nothing\nThe captured screen:\n(\|[^\n]{23}\|\n){3}\|NAV 1 \|[^\n]{16}\|$/);
	});

	it('rejects a screen whose steps leave a message unread, unless keepMessages', async () => {
		const dir = copyFixture();
		await expect(generateScreen(dir, nav1({...PLAN, steps: waitForCourseMessage})))
			.rejects.toThrow(/^screen nav-1-smoke: a message is unread .*keepMessages/);
		expect(fs.existsSync(path.join(dir, 'screen.txt'))).toBe(false);
	});

	it('keeps the flashing message prompt of an unread message with keepMessages', async () => {
		const dir = copyFixture();
		await generateScreen(dir, nav1({...PLAN, steps: waitForCourseMessage, keepMessages: true}));
		const file = read(dir);
		expect(file.text[2].slice(0, 2)).toBe(MESSAGE_PROMPT);
		expect(file.mask[2].slice(0, 2)).toEqual(['i', 'i']);
	});

	it('accepts the screen once answerMessages has answered the message of the flight plan', async () => {
		const dir = copyFixture();
		await generateScreen(dir, nav1({
			...PLAN, steps: async u => {
				await waitForCourseMessage();
				await answerMessages(u);
			},
		}));
		const file = read(dir);
		expect(file.text[2].slice(0, 2)).toBe('  ');
		expect(file.text[0].slice(7)).toMatch(/KPDX .*KSEA/);
	});

	it('gives the unit the magnetic variation of the World Magnetic Model at the start date', async () => {
		// In Leg mode the unit shows the DTK by the variation at the aircraft, which has flown less than a mile from
		// HALFWAY when the screen is captured (KLNMagvar.getNavigationMagvar)
		const year = decimalYear(DEFAULT_START);
		const trueCourse = courseDeg(HALFWAY, place('KSEA'));
		const variation = declination(screenModel(), HALFWAY.lat, HALFWAY.lon, year, 0, SCREEN_DEGREE);
		// 5.91 true minus 14.71 east is -8.79, which is 351.21 magnetic: the unit shows 351
		expect(trueCourse).toBeCloseTo(5.91, 2);
		expect(variation).toBeCloseTo(14.71, 2);
		// A model that answers 0 would leave the true course on the screen
		expect(Math.abs(declination(screenModel(), place('KSEA').lat, place('KSEA').lon, year, 0, SCREEN_DEGREE)))
			.toBeGreaterThan(10);

		const dir = copyFixture();
		await generateScreen(dir, nav1({
			...PLAN, steps: async u => {
				await waitForCourseMessage();
				await answerMessages(u);
			},
		}));
		expect(read(dir).text[2].slice(7)).toBe('DTK 351\u00B0 TK 351\u00B0');
	});

	// NAV 4 without a flight plan draws only the aircraft
	const AIRCRAFT_MDX = '<Field id="aircraft" title="Lorem ipsum">x</Field>';
	const nav4 = (overrides: Partial<ScreenDescription> = {}) => nav1({
		steps: async u => {
			u.panel.inner(3);
			await u.ticks(2 * CALC_TICK);
		},
		fields: [{id: 'aircraft', find: {map: true, draw: /^icon \u25C6 /}}], ...overrides,
	});

	it('writes the map of NAV 4 with one group per element and its field', async () => {
		const dir = copyFixture(AIRCRAFT_MDX);
		await generateScreen(dir, nav4());
		const file = read(dir);
		// The map covers the page area, whose text rows stay blank
		expect(file.text.map(row => row.slice(7).trim())).toEqual(['', '', '', '']);
		expect(file.map === null).toBe(false);
		expect(file.mapFields).toEqual(['aircraft']);
		const svg = fs.readFileSync(path.join(dir, 'map.svg'), 'utf8');
		expect(svg).toContain('viewBox="0 0 112 40"');
		const groups = Array.from(svg.matchAll(/<g data-field="([^"]*)" data-draw="([^"]*)"/g), g => [g[1], g[2]]);
		expect(groups).toEqual([['aircraft', 'icon \u25C6 at 56,20']]);
		// Round dots
		expect(svg).toContain('<circle ');
	});

	it('removes the map file of an earlier run when the screen has no map, and keeps the other files', async () => {
		const dir = copyFixture(AIRCRAFT_MDX);
		await generateScreen(dir, nav4());
		expect(fs.existsSync(path.join(dir, 'map.svg'))).toBe(true);
		fs.cpSync(path.join(FIXTURE, 'fields.mdx'), path.join(dir, 'fields.mdx'));
		await generateScreen(dir, nav1());
		expect(fs.existsSync(path.join(dir, 'map.svg'))).toBe(false);
		expect(fs.existsSync(path.join(dir, 'fields.mdx'))).toBe(true);
		expect(read(dir).map).toBe(null);
	});

	it('fails on a map element that belongs to no field, and writes nothing', async () => {
		const dir = copyFixture('');
		await expect(generateScreen(dir, nav4({fields: []})))
			.rejects.toThrow(/^screen nav-1-smoke: the element "icon \u25C6 at 56,20" of the map belongs to no field$/);
		expect(fs.existsSync(path.join(dir, 'screen.txt'))).toBe(false);
		expect(fs.existsSync(path.join(dir, 'map.svg'))).toBe(false);
	});

	it('gives the unit the magnetic variation at the year of boot.start', async () => {
		// As the test above, at a start in the last year of the model, where the variation has drifted far enough to
		// change the DTK the unit shows
		const start = new Date('2029-11-01T12:00:00Z');
		const trueCourse = courseDeg(HALFWAY, place('KSEA'));
		const dtk = (year: number) =>
			Math.round((trueCourse - declination(screenModel(), HALFWAY.lat, HALFWAY.lon, year, 0, SCREEN_DEGREE) + 360) % 360);
		expect(dtk(decimalYear(DEFAULT_START))).toBe(351);
		expect(dtk(decimalYear(start))).toBe(352);

		const dir = copyFixture();
		await generateScreen(dir, nav1({
			...PLAN, boot: {...PLAN.boot, start}, steps: async u => {
				await waitForCourseMessage();
				await answerMessages(u);
			},
		}));
		expect(read(dir).text[2].slice(7)).toBe('DTK 352\u00B0 TK 352\u00B0');
	});

	it('widens a field under the cursor to the whole cursor', async () => {
		const dir = copyFixture();
		await generateScreen(dir, nav1({
			steps: async u => {
				u.panel.crsr();
				await u.ticks();
			},
			fields: [{id: 'page', find: {area: 'P', row: 1, from: 1, to: 3}}, {id: 'dis', find: {area: 'S', row: 0}}],
		}));
		const file = read(dir);
		// The cursor is on the cyclic field of row 1, cells 8 to 22 (capture.capture.test.ts); the locator takes cells 8 and 9
		expect(file.mask[1].join('')).toBe('........ccccccccccccccc');
		expect(file.fields.get('page')).toEqual([{grid: 'text', row: 1, from: 8, to: 23}]);
		expect(file.fields.get('dis')).toEqual([{grid: 'text', row: 0, from: 0, to: 6}]);
	});

	it('rejects a lit dot of the map that no drawing call lit, and writes nothing', async () => {
		// A frame of the map that starts with a dot lit outside every drawing call
		const proto = MapPixelContext.prototype as any;
		const reset = proto.reset;
		proto.reset = function (this: MapPixelContext) {
			reset.call(this);
			this.grid.plot(100, 2);
		};
		try {
			const dir = copyFixture(AIRCRAFT_MDX);
			await expect(generateScreen(dir, nav4())).rejects.toThrow(
				'screen nav-1-smoke: map: the map pixel 100,2 is lit, but no drawing call of the last frame lit it');
			expect(fs.existsSync(path.join(dir, 'screen.txt'))).toBe(false);
			expect(fs.existsSync(path.join(dir, 'map.svg'))).toBe(false);
		} finally {
			proto.reset = reset;
		}
	});

	it('writes each element of the map with the field that claims it', async () => {
		const dir = copyFixture([
			'<Field id="leg" title="Lorem ipsum">x</Field>', '<Field id="kpdx" title="Lorem ipsum">x</Field>',
			'<Field id="ksea" title="Lorem ipsum">x</Field>', '<Field id="aircraft" title="Lorem ipsum">x</Field>',
		].join('\n'));
		await generateScreen(dir, nav4({
			boot: {...PLAN.boot, storage: {...PLAN.boot.storage, [setting('nav4Range')]: 80, [setting('nav4Orientation')]: 'N'}},
			fields: [
				{id: 'leg', find: {map: true, draw: /^plain /}},
				{id: 'kpdx', find: {map: true, draw: /KPDX at|\u25A0 at 55,34/, many: true}},
				{id: 'ksea', find: {map: true, draw: /KSEA at|\u25A0 at 57,6/, many: true}},
				{id: 'aircraft', find: {map: true, draw: /^icon \u25C6 /}},
			],
		}));
		const svg = fs.readFileSync(path.join(dir, 'map.svg'), 'utf8');
		const groups = Array.from(svg.matchAll(/<g data-field="([^"]*)" data-draw="([^"]*)"/g), g => [g[1], g[2]]);
		expect(groups).toEqual([
			['leg', 'plain KPDX KSEA'],
			['kpdx', 'icon \u25A0 at 55,34'], ['kpdx', 'label KPDX at 55,34'],
			['ksea', 'icon \u25A0 at 57,6'], ['ksea', 'label KSEA at 57,6'],
			['aircraft', 'icon \u25C6 at 56,20'],
		]);
		expect(read(dir).mapFields).toEqual(['leg', 'kpdx', 'ksea', 'aircraft']);
	});

	it('rejects a folder name that is not a screen id', async () => {
		const dir = path.join(copyFixture(), '..', 'Not_An_Id');
		fs.mkdirSync(dir);
		await expect(generateScreen(dir, nav1())).rejects.toThrow(/^screen Not_An_Id: .*\[a-z0-9-\]/);
	});
});

describe('messageUnread', () => {
	const BLANK = '                       ';
	/** A capture of NAV 1's frame with `row` as row 2 and `mask` as its looks */
	const capture = (row: string, mask: string): CapturedScreen => ({
		text: [BLANK, BLANK, row, BLANK], mask: [BLANK, BLANK, mask, BLANK].map(m => Array.from(m.replace(/ /g, '.'))) as CapturedScreen['mask'],
		pageBar: 91, map: null,
	});

	it('finds the flashing message prompt in the status column', () => {
		expect(messageUnread(capture(`${MESSAGE_PROMPT}    |                `, 'ii.....................'))).toBe(true);
	});

	it('takes a steady prompt for a message that was read', () => {
		expect(messageUnread(capture(`${MESSAGE_PROMPT}    |                `, 'II.....................'))).toBe(false);
	});

	it('takes the glyphs of the prompt elsewhere for no prompt, flashing or not', () => {
		expect(messageUnread(capture(`      |  ${MESSAGE_PROMPT}            `, '.........ii............'))).toBe(false);
		expect(messageUnread(capture(`${MESSAGE_PROMPT}    |                `, 'i......................'))).toBe(false);
		expect(messageUnread(capture(`${MESSAGE_PROMPT}    |                `, '.i.....................'))).toBe(false);
	});
});
