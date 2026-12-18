import type {HeadlessUnit} from '../../../vendor/kln89/kln89/test/harness/boot';
import {mapRows} from '../../../vendor/kln89/kln89/test/harness/render/map';
import type {CellLook} from '../../src/lib/screenFile.ts';
import type {MapElement} from '../../../shared/generator/mapFrame.ts';

/** A look as the harness reads it on one tick: normal, underlined, underline alone, reverse video, dark by the blink */
export type ReadLook = '.' | 'U' | 'u' | 'I' | 'B';

export interface CapturedScreen {
	text: string[];
	mask: CellLook[][];
	/** The dot column where the page bar starts, or null without a bar */
	pageBar: number | null;
	/** With NAV 4's map on the screen: the shifted grid and the map's 40 rows of 112 dots, `#` lit */
	map: {text: string[]; mask: CellLook[][]; rows: string[]; elements: MapElement[]} | null;
}

/** The recorder of the map elements; see captureScreen */
export interface MapRecorder {
	elementsOf(canvas: HTMLCanvasElement): MapElement[];
}

/** The order in which looks are named: a set's key and its message do not depend on the order of the reads */
const READ_LOOKS: ReadLook[] = ['.', 'I', 'U', 'u', 'B'];

/**
 * What a cell shows over one blink cycle, by the looks it read: a steady look stays, normal text that goes dark is flashing
 * text, reverse video that goes dark or normal is flashing reverse video, and the cursor that loses its characters (u)
 * or goes dark as a whole (B), or both, is the flashing cursor.
 */
const MERGED: Record<string, CellLook> = {
	'.': '.', 'I': 'I', 'U': 'U', 'u': 'u',
	'.B': 'b', 'IB': 'i', '.I': 'i', 'Uu': 'c', 'UB': 'c', 'UuB': 'c',
};

/** The looks of a set in the order of READ_LOOKS */
function ordered(seen: ReadonlySet<ReadLook>): string[] {
	return [...READ_LOOKS.filter(look => seen.has(look)), ...[...seen].filter(look => !READ_LOOKS.includes(look))];
}

/** "A", "A and B", "A, B and C" */
function names(looks: string[]): string {
	return looks.length < 2 ? looks.join('') : `${looks.slice(0, -1).join(', ')} and ${looks[looks.length - 1]}`;
}

/**
 * The look a cell shows over one blink cycle, from the looks it read on the ticks of the cycle.
 * @throws Error naming the looks when the set is not one the table knows: a cell the capture cannot merge must fail, not
 * come out as normal text
 */
export function mergeLooks(seen: ReadonlySet<ReadLook>): CellLook {
	const looks = ordered(seen);
	const merged = Object.prototype.hasOwnProperty.call(MERGED, looks.join('')) ? MERGED[looks.join('')] : undefined;
	if (merged === undefined) {
		throw new Error(`a cell showed the looks ${names(looks)} during one blink cycle, which the capture cannot merge`);
	}
	return merged;
}

/** One read of a grid: its rows of text and the harness's mask of them */
export interface GridRead {
	text: string[];
	mask: string[];
}

/**
 * Merges the reads of one blink cycle into one grid. The characters are those of the last read (a clock may tick during
 * the cycle); the look of each cell is mergeLooks of the looks it read.
 * @throws Error when the reads differ in size, and on a cell that cannot be merged
 */
export function mergeCycle(reads: GridRead[]): {text: string[]; mask: CellLook[][]} {
	if (reads.length === 0) throw new Error('mergeCycle needs at least one read');
	const last = reads[reads.length - 1];
	for (const read of reads) {
		const same = read.mask.length === last.mask.length && read.text.length === last.text.length &&
			read.mask.every((row, r) => row.length === last.mask[r].length);
		if (!same) throw new Error('mergeCycle: the reads of one cycle differ in size');
	}
	const mask = last.mask.map((row, r) => Array.from(row, (_, c) =>
		mergeLooks(new Set(reads.map(read => read.mask[r][c] as ReadLook)))));
	return {text: last.text, mask};
}

/** What decides which screen a read is of */
export interface ScreenState {
	pageBar: number | null;
	/** Whether NAV 4's map is on the screen */
	map: boolean;
}

/**
 * Checks that the page bar and the presence of the map were the same on every tick of the cycle; reads of two different
 * pages would otherwise merge into a screen that never existed.
 * @throws Error `the screen changed during the blink cycle: page bar 91 → 106`
 */
export function checkStable(states: ScreenState[]): void {
	const first = states[0];
	for (const [key, name] of [['pageBar', 'page bar'], ['map', 'map']] as const) {
		const other = states.find(s => s[key] !== first[key]);
		if (other) throw new Error(`the screen changed during the blink cycle: ${name} ${first[key]} → ${other[key]}`);
	}
}

/** NAV 4's map canvas when it is on the screen: outside a `.d-none` subtree */
function visibleMap(): HTMLCanvasElement | null {
	const shown = Array.from(document.querySelectorAll('canvas.nav4-map')).filter(c => c.closest('.d-none') === null);
	if (shown.length > 1) throw new Error(`${shown.length} NAV 4 maps on the screen`);
	return shown.length === 1 ? shown[0] as HTMLCanvasElement : null;
}

interface Read {
	state: ScreenState;
	grid: GridRead;
	mapGrid: GridRead | null;
	canvas: HTMLCanvasElement | null;
}

function readOnce(unit: HeadlessUnit): Read {
	const canvas = visibleMap();
	return {
		state: {pageBar: unit.screen.pageBarColumn(), map: canvas !== null},
		grid: {text: unit.screen.text(), mask: unit.screen.mask()},
		mapGrid: canvas === null ? null : {text: unit.screen.mapText(), mask: unit.screen.mapMask()},
		canvas,
	};
}

/** The ticks of one blink cycle: the core's TickController darkens flashing cells on one display tick in four */
const CYCLE_TICKS = 4;

/**
 * Reads the screen of the booted unit on four consecutive display ticks, one blink cycle, and merges the reads, so that a
 * flashing cell is marked whatever the phase was at the start. The map's dots are those of the last read.
 * @param recorder the recorder of the map elements, which the caller starts before the page opens and stops after the
 * capture. Without one, `elements` is empty.
 * @throws Error `the screen changed during the blink cycle: …` when the page bar or the presence of the map differs
 * between the reads, and on a cell that cannot be merged (see mergeLooks)
 */
export async function captureScreen(unit: HeadlessUnit, recorder?: MapRecorder): Promise<CapturedScreen> {
	const reads: Read[] = [];
	for (let i = 0; i < CYCLE_TICKS; i++) {
		await unit.ticks();
		reads.push(readOnce(unit));
	}
	checkStable(reads.map(read => read.state));
	const last = reads[reads.length - 1];
	const {text, mask} = mergeCycle(reads.map(read => read.grid));
	let map: CapturedScreen['map'] = null;
	if (last.canvas !== null) {
		const grid = mergeCycle(reads.map(read => read.mapGrid!));
		// mapRows() reads the first canvas.nav4-map of the document, which must be the one on the screen
		if (document.querySelector('canvas.nav4-map') !== last.canvas) {
			throw new Error('the map on the screen is not the first canvas.nav4-map of the document');
		}
		map = {...grid, rows: mapRows(), elements: recorder?.elementsOf(last.canvas) ?? []};
	}
	return {text, mask, pageBar: last.state.pageBar, map};
}
