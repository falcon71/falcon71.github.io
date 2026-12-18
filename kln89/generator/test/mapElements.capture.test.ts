import {afterEach, describe, expect, it} from 'vitest';
import type {AirportFacility} from '@microsoft/msfs-sdk';
import {poweredUnit} from '../../../vendor/kln89/kln89/test/harness/pages';
import {savedFlightplan} from '../../../vendor/kln89/kln89/test/harness/flightplan';
import {CALC_TICK} from '../../../vendor/kln89/kln89/test/harness/nearest';
import {showPage} from '../../../vendor/kln89/kln89/test/harness/waypointPages';
import {setApproach} from '../../../vendor/kln89/kln89/test/harness/approaches';
import {mapRows} from '../../../vendor/kln89/kln89/test/harness/render/map';
import {pointFrom} from '../../../vendor/kln89/klncore/testing/navdata/geometry';
import {NAV4_MAP_GRIDS, shiftedCellsBox} from '../../../vendor/kln89/kln89/src/controls/map/Nav4Map';
import {CoordinateMapDrawContext, MapPixelContext} from '../../../vendor/kln89/klncore/src/map/MapDrawContext';
import {PixelGrid} from '../../../vendor/kln89/klncore/src/map/PixelGrid';
import {checkCoverage, type MapElement} from '../../../shared/generator/mapFrame.ts';
import {captureScreen} from '../lib/capture.ts';
import {recordMapElements, type MapRecorder} from '../lib/mapElements.ts';
import {airspacesOf, facilitiesOf, facility, loadAirspaces, loadExtract, loadProcedures, place, pointNamesOf} from '../lib/navdata.ts';

/** The symbols of the map's glyphs (Nav4Map.tsx) */
const SQUARE = '\u25A0';
const DIAMOND = '\u25C6';

let recorder: MapRecorder | null = null;

// A failing test leaves no wrapped prototype behind
afterEach(() => {
	recorder?.stop();
	recorder = null;
});

type Props = Awaited<ReturnType<typeof poweredUnit>>['props'];

interface Nav4Options {
	position: {lat: number; lon: number};
	/** FPL 0, stored before the boot. Default none */
	plan?: string[];
	range: number;
	/** The SUA layer of the menu. Default off */
	sua?: boolean;
	/** Runs after the boot, before NAV 4 shows */
	before?: (props: Props) => Promise<void>;
}

/**
 * A powered unit with the extract, its procedures and its airspaces, NAV 4 north up at the range, captured with a
 * recorder that was started before the page showed, as generate records a screen
 */
async function nav4(options: Nav4Options) {
	const x = loadExtract();
	const {unit, props} = await poweredUnit({
		position: options.position,
		facilities: facilitiesOf(x, loadProcedures()),
		airspaces: airspacesOf(loadAirspaces(), x),
		storage: options.plan === undefined ? {} : savedFlightplan(0, options.plan.map(facility)),
	});
	props.userSettings.getSetting('nav4Range').set(options.range);
	props.userSettings.getSetting('nav4Orientation').set('N');
	// The SUA layer is volatile: the menu keeps it in the page's memory (Nav4Menu)
	props.memory.nav4.sua = options.sua ?? false;
	await options.before?.(props);
	recorder = recordMapElements(pointNamesOf(x));
	await showPage(unit, 'NAV', 4);
	await unit.ticks(2 * CALC_TICK);
	const map = (await captureScreen(unit, recorder)).map;
	if (map === null) throw new Error('NAV 4 shows no map');
	return {unit, props, map};
}

/** Halfway between KPDX and KSEA */
const HALFWAY = () => ({lat: (place('KPDX').lat + place('KSEA').lat) / 2, lon: (place('KPDX').lon + place('KSEA').lon) / 2});

/** FPL 0 from KPDX to KSEA, the aircraft halfway, at 80 NM: both airports and their labels are on the map */
const planState = () => nav4({position: HALFWAY(), plan: ['KPDX', 'KSEA'], range: 80});

const blocks = (rows: string[]) => rows.join('\n') + '\n';

/** Whether a dot lies in a box of the map: its left column, its top row, its width and its height */
const inBox = ([x, y]: [number, number], [left, top, width, height]: readonly number[]) =>
	x >= left && x < left + width && y >= top && y < top + height;

const draws = (elements: MapElement[]) => elements.map(e => e.draw);

describe('the map elements of NAV 4', () => {
	it('are the drawing calls of the last frame, in the order the map draws them', async () => {
		const {map} = await planState();
		expect(draws(map.elements)).toEqual([
			'plain KPDX KSEA',
			`icon ${SQUARE} at 55,34`, 'label KPDX at 55,34',
			`icon ${SQUARE} at 57,6`, 'label KSEA at 57,6',
			`icon ${DIAMOND} at 56,20`,
		]);
		checkCoverage(blocks(map.rows), map.elements);
	});

	it('leave out the dots the unit darkens under the map\'s text', async () => {
		// 25 NM east of halfway at 10 NM, the leg runs down the left edge of the map, through the box of the range `10`
		const {map} = await nav4({position: pointFrom(HALFWAY(), 90, 25), plan: ['KPDX', 'KSEA'], range: 10});
		const box = shiftedCellsBox(7, 7 + '10'.length - 1, 3);
		expect(draws(map.elements)).toEqual(['plain KPDX KSEA', `icon ${DIAMOND} at 56,20`]);
		const leg = map.elements[0];
		// The leg reaches the row above the box inside its columns, and no element has a dot in the box
		expect(leg.pixels.some(([x, y]) => y === box[1] - 1 && x >= box[0] && x < box[0] + box[2])).toBe(true);
		expect(map.elements.flatMap(e => e.pixels).filter(dot => inBox(dot, box))).toEqual([]);
		checkCoverage(blocks(map.rows), map.elements);
	});

	it('take the outline of an SUA as an element of its own', async () => {
		const {map} = await nav4({position: pointFrom(place('KSEA'), 180, 5), range: 20, sua: true});
		expect(draws(map.elements)).toEqual(['sua SEATTLE CLASS B', `icon ${DIAMOND} at 56,20`]);
		checkCoverage(blocks(map.rows), map.elements);
	});

	it('take ARC, which the map draws after the boxes of its text, as an element of its own', async () => {
		// VOR/DME 27 of KYKM over WIKIK, loaded on YKM's 180 magnetic radial (201 true) on the arc of 13 NM: the load puts
		// the entry D180M where the aircraft is and makes the arc the active leg
		const kykm = facilitiesOf(loadExtract(), loadProcedures())
			.find(f => f.icaoStruct.ident === 'KYKM' && f.icaoStruct.type === 'A') as AirportFacility;
		const {props, map} = await nav4({
			position: pointFrom(place('YKM'), 201, 13), range: 20,
			before: async props => {
				await setApproach(props, kykm, 'D27', 'WIKIK');
			},
		});
		expect(props.memory.flightplans[0].getLegs().map(leg => leg.wpt.icaoStruct.ident)).toEqual(['D180M', 'FAYCE', 'EMAME', 'YKM', 'RW27', 'YKM']);
		expect(props.memory.nav.activeWaypoint.getActiveFplIdx()).toBe(1);
		expect(draws(map.elements)).toEqual([
			'arc 46.4678,-120.7215 46.3683,-120.5570 dashed',
			'arc 46.3683,-120.5570 46.4782,-120.1602',
			'plain FAYCE EMAME',
			'plain EMAME YKM',
			'plain YKM 46.5654,-120.5311',
			`icon ${SQUARE} at 56,20`, 'label D180M at 56,20',
			`icon ${SQUARE} at 72,13`, 'label FAYCE at 72,13',
			`icon ${SQUARE} at 64,10`, 'label EMAME at 64,10',
			`icon ${SQUARE} at 61,8`, 'label YKM at 61,8',
			`icon ${SQUARE} at 57,8`, 'label RW27 at 57,8',
			`icon ${DIAMOND} at 56,20`,
			'fixed-label ARC',
		]);
		checkCoverage(blocks(map.rows), map.elements);
	});

	it('fail to start on a method of a drawing context they do not know, and leave the contexts as they were', () => {
		const ownOf = (proto: object) => Object.getOwnPropertyNames(proto).map(m => [m, Object.getOwnPropertyDescriptor(proto, m)!.value]);
		const before = [ownOf(CoordinateMapDrawContext.prototype), ownOf(MapPixelContext.prototype)];
		const proto = MapPixelContext.prototype as any;
		proto.drawSomethingNew = () => undefined;
		try {
			// Kept where afterEach stops it, should it ever start
			expect(() => {
				recorder = recordMapElements();
			}).toThrow(/^MapPixelContext has the methods drawSomethingNew, which mapElements.ts does not know/);
		} finally {
			delete proto.drawSomethingNew;
		}
		expect([ownOf(CoordinateMapDrawContext.prototype), ownOf(MapPixelContext.prototype)]).toEqual(before);
		// No recorder stayed installed: a new one starts
		recorder = recordMapElements();
	});

	it('own no dot that was plotted outside a drawing call', async () => {
		const {map} = await planState();
		const grid = NAV4_MAP_GRIDS.get(document.querySelector('canvas.nav4-map') as HTMLCanvasElement)!;
		expect(grid.isLit(0, 39)).toBe(false);
		grid.plot(0, 39);
		expect(() => checkCoverage(blocks(mapRows()), map.elements))
			.toThrow('the map pixel 0,39 is lit, but no drawing call of the last frame lit it');
	});
});

/** A map of NAV 4's size with its own drawing context, registered for a canvas of its own as NAV 4 registers its map */
function ownMap(context = (grid: PixelGrid) => new MapPixelContext(grid, {} as any, {shorten: 0})) {
	const grid = new PixelGrid(112, 40);
	const canvas = document.createElement('canvas') as HTMLCanvasElement;
	NAV4_MAP_GRIDS.set(canvas, grid);
	return {grid, canvas, ctx: context(grid)};
}

describe('the recorder of the map elements', () => {
	it('keeps no call a grid saw before its first frame', () => {
		recorder = recordMapElements();
		const {canvas, ctx} = ownMap();
		ctx.drawLine(0, 0, 3, 0);
		expect(recorder.elementsOf(canvas)).toEqual([]);
		ctx.reset();
		ctx.drawLine(0, 1, 3, 1);
		expect(recorder.elementsOf(canvas)).toEqual([{draw: 'plain at 0,1 3,1', pixels: [[0, 1], [1, 1], [2, 1]]}]);
	});

	it('starts a new frame on reset, which keeps nothing of the frame before', () => {
		recorder = recordMapElements();
		const {grid, canvas, ctx} = ownMap();
		ctx.reset();
		ctx.drawLine(0, 0, 3, 0);
		ctx.reset();
		ctx.drawLine(0, 1, 3, 1);
		// A dot of the first frame's line, lit again outside a drawing call, belongs to no element of the second frame
		grid.plot(0, 0);
		expect(recorder.elementsOf(canvas)).toEqual([{draw: 'plain at 0,1 3,1', pixels: [[0, 1], [1, 1], [2, 1]]}]);
	});

	it('fails on a subclass of MapPixelContext with a method it does not know, at its first frame and in elementsOf', () => {
		class Probe extends MapPixelContext {
			drawSomethingNew(): void {
			}
		}
		recorder = recordMapElements();
		const {canvas, ctx} = ownMap(grid => new Probe(grid, {} as any, {shorten: 0}));
		const unknown = /^Probe has the methods drawSomethingNew, which mapElements.ts does not know; say there whether they draw$/;
		expect(() => ctx.reset()).toThrow(unknown);
		expect(() => recorder!.elementsOf(canvas)).toThrow(unknown);
	});
});

