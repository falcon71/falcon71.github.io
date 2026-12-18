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

/** A merged grid: its rows of text and the look of each cell over the cycle */
export interface MergedGrid {
	text: string[];
	mask: CellLook[][];
}

/** The first flashing cell of a grid: the read on which it differs, and the cell and its looks as a message names them */
interface Flash {
	read: number;
	cell: string;
	looks: string;
}

const CHANGED = 'the screen changed during the blink cycle';

/** The message for two flashing cells that are dark on different reads */
function differentReads(a: Flash, b: Flash): string {
	return `${CHANGED}: ${a.cell} showed ${a.looks}, but ${b.cell} ${b.looks}`;
}

/**
 * Merges the reads of one grid and finds the read on which its flashing cells are dark.
 * @param rows how the messages name a row of the grid: `row`, or `shifted row`
 */
function mergeGrid(reads: GridRead[], rows: string): {merged: MergedGrid; flash: Flash | null} {
	if (reads.length === 0) throw new Error('mergeCycle needs at least one read');
	const last = reads[reads.length - 1];
	for (const read of reads) {
		const same = read.mask.length === last.mask.length && read.text.length === last.text.length &&
			read.mask.every((row, r) => row.length === last.mask[r].length);
		if (!same) throw new Error('mergeCycle: the reads of one cycle differ in size');
	}
	if (reads.length < 3) throw new Error('mergeCycle needs the reads of a blink cycle, at least three');
	let flash: Flash | null = null;
	const mask = last.mask.map((row, r) => Array.from(row, (_, c) => {
		const looks = reads.map(read => read.mask[r][c] as ReadLook);
		if (looks.every(look => look === looks[0])) return mergeLooks(new Set(looks));
		const here: Flash = {read: -1, cell: `${rows} ${r}, column ${c}`, looks: `the looks ${looks.join(', ')}`};
		// A flash is the dark tick: one read differs from all the others, which agree
		here.read = looks.findIndex((look, i) => {
			const others = looks.filter((_, j) => j !== i);
			return look !== others[0] && others.every(other => other === others[0]);
		});
		if (here.read < 0) throw new Error(`${CHANGED}: ${here.cell} showed ${here.looks}`);
		const chars = reads.map(read => Array.from(read.text[r] ?? '')[c] ?? '');
		if (chars.some(ch => ch !== chars[0])) {
			const named = chars.map(ch => `"${ch}"`).join(', ');
			throw new Error(`${CHANGED}: ${here.cell} showed ${here.looks} with the characters ${named}`);
		}
		if (flash === null) flash = here;
		else if (flash.read !== here.read) throw new Error(differentReads(flash, here));
		return mergeLooks(new Set(looks));
	}));
	return {merged: {text: last.text, mask}, flash};
}

/**
 * Merges the reads of one blink cycle into one grid. The characters are those of the last read (a clock may tick during
 * the cycle, in a cell whose look stays); the look of each cell is mergeLooks of the looks it read. A cell flashes when
 * one read of the cycle, the dark tick, differs from all the others, and every flashing cell is dark on the same read.
 * @throws Error `the screen changed during the blink cycle: …` naming the cell and its looks when a cell's look differs on
 * more than one read, when two flashing cells differ on different reads, or when a flashing cell's character changes;
 * when the reads differ in size, and on a cell that cannot be merged
 */
export function mergeCycle(reads: GridRead[]): MergedGrid {
	return mergeGrid(reads, 'row').merged;
}

/**
 * Merges the reads of the text grid and, on NAV 4, of the shifted grid as mergeCycle does, and holds the flashing cells
 * of both grids to one dark read.
 * @throws Error as mergeCycle, and `the screen changed during the blink cycle: …` naming a cell of each grid when the two
 * grids flash on different reads
 */
export function mergeGrids(grid: GridRead[], map: GridRead[] | null): {grid: MergedGrid; map: MergedGrid | null} {
	const text = mergeGrid(grid, 'row');
	if (map === null) return {grid: text.merged, map: null};
	const shifted = mergeGrid(map, 'shifted row');
	if (text.flash !== null && shifted.flash !== null && text.flash.read !== shifted.flash.read) {
		throw new Error(differentReads(text.flash, shifted.flash));
	}
	return {grid: text.merged, map: shifted.merged};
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
 * between the reads or the reads are not one blink (see mergeGrids), and on a cell that cannot be merged (see mergeLooks)
 */
export async function captureScreen(unit: HeadlessUnit, recorder?: MapRecorder): Promise<CapturedScreen> {
	const reads: Read[] = [];
	for (let i = 0; i < CYCLE_TICKS; i++) {
		await unit.ticks();
		reads.push(readOnce(unit));
	}
	checkStable(reads.map(read => read.state));
	const last = reads[reads.length - 1];
	const merged = mergeGrids(reads.map(read => read.grid), last.canvas === null ? null : reads.map(read => read.mapGrid!));
	const {text, mask} = merged.grid;
	let map: CapturedScreen['map'] = null;
	if (last.canvas !== null) {
		const grid = merged.map!;
		// mapRows() reads the first canvas.nav4-map of the document, which must be the one on the screen
		if (document.querySelector('canvas.nav4-map') !== last.canvas) {
			throw new Error('the map on the screen is not the first canvas.nav4-map of the document');
		}
		map = {...grid, rows: mapRows(), elements: recorder?.elementsOf(last.canvas) ?? []};
	}
	return {text, mask, pageBar: last.state.pageBar, map};
}
