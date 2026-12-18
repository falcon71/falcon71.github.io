import {COLUMNS, PAGE_AREA_COLUMN, ROWS, STATUS_COLUMNS} from '../../src/lib/display.ts';
import type {CellLook, FieldPart, Grid} from '../../src/lib/screenFile.ts';

/** The status column (cells 0-5), the page area (cells 7-22), the whole row, the shifted grid of the map (cells 7-22) */
export type Area = 'S' | 'P' | 'F' | 'M';

/**
 * Where a field is on the screen:
 * - a regex, searched in the status column, the page area and, with a map, the shifted grid; never in the whole row;
 * - a regex with an area, and optionally one row of it;
 * - a place: one row of an area (`row` is required), trimmed to its non-blank cells or cut at `from`/`to`;
 * - a map locator: the elements of the map whose description (`line KPDX KSEA`) `draw` matches; exactly one element,
 *   or with `many` at least one.
 * Rows count from 0 (0-3). Columns count from 0 within the area (0-5 for S, 0-15 for P and M, 0-22 for F, `to`
 * exclusive).
 */
export type Locator =
	| RegExp
	| {re: RegExp; area?: Area; row?: number}
	| {area: Area; row?: number; from?: number; to?: number}
	| MapLocator;

export interface MapLocator {
	map: true;
	draw: RegExp;
	many?: boolean;
}

type TextLocator = Exclude<Locator, MapLocator>;

/**
 * An array of locators gives a field of several parts. The locators of a field are all text locators or all map
 * locators.
 */
export interface FieldDef {
	id: string;
	find: Locator | Locator[];
}

const ID = /^[a-z0-9-]+$/;
const DIVIDER_COLUMN = STATUS_COLUMNS;
/** The character in the divider's cell, in a row of a page that has a status column and a page area */
const DIVIDER = '|';
const CURSOR: ReadonlySet<CellLook> = new Set<CellLook>(['U', 'u', 'c']);

interface Text {
	text: string[];
	map: {text: string[]} | null;
}

interface Region {
	name: Area;
	grid: Grid;
	offset: number;     // cell of the grid where the area's column 0 is
	width: number;
}

function region(name: Area, screen: Text): Region {
	switch (name) {
		case 'S':
			return {name, grid: 'text', offset: 0, width: STATUS_COLUMNS};
		case 'P':
			return {name, grid: 'text', offset: PAGE_AREA_COLUMN, width: COLUMNS - PAGE_AREA_COLUMN};
		case 'F':
			return {name, grid: 'text', offset: 0, width: COLUMNS};
		case 'M':
			if (screen.map === null) throw new Error('area M does not exist on a screen without a map');
			return {name, grid: 'map', offset: PAGE_AREA_COLUMN, width: COLUMNS - PAGE_AREA_COLUMN};
		default:
			throw new Error(`unknown area "${name}"`);
	}
}

/** The areas a locator without an area searches, in screen order. */
function searchedRegions(screen: Text): Region[] {
	const names: Area[] = screen.map === null ? ['S', 'P'] : ['S', 'P', 'M'];
	return names.map(name => region(name, screen));
}

function checkRow(reg: Region, row: number | undefined): number {
	if (row === undefined) throw new Error(`area ${reg.name} needs a row`);
	if (!Number.isInteger(row) || row < 0 || row >= ROWS) {
		throw new Error(`row ${row} is outside the ${ROWS} rows of area ${reg.name}`);
	}
	return row;
}

/** The cells of one row of an area. */
function cells(reg: Region, row: number, screen: Text): string {
	const rows = reg.grid === 'text' ? screen.text : screen.map!.text;
	return rows[row].slice(reg.offset, reg.offset + reg.width);
}

function matches(re: RegExp, reg: Region, row: number, screen: Text): FieldPart[] {
	// A clone, so that the caller's lastIndex is neither read nor changed
	const clone = new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g');
	const content = cells(reg, row, screen);
	const parts: FieldPart[] = [];
	let m: RegExpExecArray | null;
	while ((m = clone.exec(content)) !== null) {
		if (m[0] === '') throw new Error(`${re} matches an empty string`);
		parts.push({grid: reg.grid, row, from: reg.offset + m.index, to: reg.offset + m.index + m[0].length});
	}
	return parts;
}

function locateRegex(re: RegExp, areaName: Area | undefined, row: number | undefined, screen: Text): FieldPart[] {
	if (row !== undefined && areaName === undefined) throw new Error(`${re} names a row but no area`);
	const regions = areaName === undefined ? searchedRegions(screen) : [region(areaName, screen)];
	const found: FieldPart[] = [];
	for (const reg of regions) {
		const rows = row === undefined ? Array.from({length: ROWS}, (_, i) => i) : [checkRow(reg, row)];
		for (const index of rows) found.push(...matches(re, reg, index, screen));
	}
	if (found.length === 0) {
		// A full-screen page has no status column and no page area, which is all a regex without an area searches
		const fullScreen = areaName === undefined && screen.text.every(r => Array.from(r)[DIVIDER_COLUMN] !== DIVIDER);
		throw new Error(`${re} matches nothing` + (fullScreen ? `; this screen has no divider in cell ${DIVIDER_COLUMN}, ` +
			"a full-screen page, whose rows only a regex with area: 'F' searches" : ''));
	}
	if (found.length > 1) throw new Error(`${re} matches ${found.length} times`);
	return found;
}

function locatePlace(areaName: Area, row: number | undefined, from: number | undefined, to: number | undefined,
					 screen: Text): FieldPart[] {
	const reg = region(areaName, screen);
	const index = checkRow(reg, row);
	let start: number;
	let end: number;
	if (from === undefined && to === undefined) {
		const content = cells(reg, index, screen);
		start = content.search(/[^ ]/);
		if (start < 0) throw new Error(`row ${index} of area ${areaName} is blank`);
		end = content.replace(/ +$/, '').length;
	} else {
		start = from ?? 0;
		end = to ?? reg.width;
		if (!Number.isInteger(start) || !Number.isInteger(end) || start < 0 || start >= end || end > reg.width) {
			throw new Error(`columns ${start} to ${end} are outside the ${reg.width} columns of area ${areaName}`);
		}
	}
	return [{grid: reg.grid, row: index, from: reg.offset + start, to: reg.offset + end}];
}

function locate(loc: TextLocator, screen: Text): FieldPart[] {
	if (loc instanceof RegExp) return locateRegex(loc, undefined, undefined, screen);
	if ('re' in loc) return locateRegex(loc.re, loc.area, loc.row, screen);
	return locatePlace(loc.area, loc.row, loc.from, loc.to, screen);
}

function isMapLocator(loc: Locator): loc is MapLocator {
	return !(loc instanceof RegExp) && 'map' in loc;
}

type Field = {id: string} & ({map: false; finds: TextLocator[]} | {map: true; finds: MapLocator[]});

/**
 * The field definitions of a screen description, with their locators as a list and whether each is a map field.
 * @throws Error `field <id>: ...` for a bad id, an id defined twice, an empty list and a mix of text and map locators
 */
function fieldsOf(defs: FieldDef[]): Field[] {
	const ids = new Set<string>();
	return defs.map(({id, find}) => {
		try {
			if (!ID.test(id)) throw new Error(`the id must match ${ID}`);
			if (ids.has(id)) throw new Error('is defined twice');
			ids.add(id);
			const finds = Array.isArray(find) ? find : [find];
			if (finds.length === 0) throw new Error('has no locator');
			const maps = finds.filter(isMapLocator);
			if (maps.length === finds.length) return {id, map: true, finds: maps};
			if (maps.length > 0) throw new Error('mixes text and map locators');
			return {id, map: false, finds: finds as TextLocator[]};
		} catch (e) {
			throw new Error(`field ${id}: ${(e as Error).message}`);
		}
	});
}

/** Runs `f`, with an error that names the field. */
function inField<T>(id: string, f: () => T): T {
	try {
		return f();
	} catch (e) {
		throw new Error(`field ${id}: ${(e as Error).message}`);
	}
}

function overlap(a: FieldPart, b: FieldPart): boolean {
	return a.grid === b.grid && a.row === b.row && a.from < b.to && b.from < a.to;
}

function checkGrid(kind: string, rows: string[]): void {
	if (rows.length !== ROWS) throw new Error(`${kind} must have ${ROWS} rows of ${COLUMNS} characters, not ${rows.length} rows`);
	rows.forEach((row, i) => {
		if (row.length !== COLUMNS) throw new Error(`${kind} row ${i} has ${row.length} characters instead of ${COLUMNS}`);
	});
}

/**
 * Turns the text fields of a screen description into cell ranges. The map fields are left to locateMapFields.
 *
 * @param screen the 4 rows of 23 characters as captured, and the shifted grid of a screen with a map
 * @return the parts of each field in the order of the definitions
 * @throws Error `field <id>: ...` for a field that matches nothing or more than once, lies in the area M of a screen
 * without a map, or overlaps another field, and for a bad definition of any field
 */
export function locateFields(screen: Text, defs: FieldDef[]): Map<string, FieldPart[]> {
	checkGrid('text', screen.text);
	if (screen.map !== null) checkGrid('map text', screen.map.text);
	const fields = new Map<string, FieldPart[]>();
	const owners: {id: string; part: FieldPart}[] = [];
	for (const field of fieldsOf(defs)) {
		if (field.map) continue;
		const {id, finds} = field;
		inField(id, () => {
			const parts: FieldPart[] = [];
			for (const loc of finds) parts.push(...locate(loc, screen));
			parts.forEach((part, i) => {
				if (parts.slice(0, i).some(other => overlap(part, other))) throw new Error('overlaps itself');
				const other = owners.find(o => overlap(part, o.part));
				if (other) throw new Error(`overlaps field ${other.id}`);
			});
			fields.set(id, parts);
			owners.push(...parts.map(part => ({id, part})));
		});
	}
	return fields;
}

/** The area a cell is in, as far as a cursor is concerned: the status column, the divider, the page area. */
function zone(column: number): number {
	return column < DIVIDER_COLUMN ? 0 : column === DIVIDER_COLUMN ? 1 : 2;
}

/**
 * Widens the text fields to the cursor that marks them: a run of underlined cells in one row of one grid belongs as a
 * whole to the field it touches, so that pointing anywhere at what the cursor marks opens that field. A run ends at
 * the edge of the area it starts in: the status column, the divider or the page area in a row that has the divider,
 * the whole row in a row without it (a full-screen page), and the page area on the shifted grid. Changes `fields` in
 * place.
 * @param screen the text and the looks of the 4 rows of 23 cells, and the looks of the shifted grid of a screen with a
 * map
 * @throws Error when one cursor marks two fields
 */
export function extendToCursor(fields: Map<string, FieldPart[]>,
							   screen: {text: string[]; mask: CellLook[][]; map: {mask: CellLook[][]} | null}): void {
	const grids: [Grid, CellLook[][]][] = [['text', screen.mask]];
	if (screen.map !== null) grids.push(['map', screen.map.mask]);
	for (const [grid, mask] of grids) {
		for (let row = 0; row < ROWS; row++) {
			const framed = grid === 'map' || Array.from(screen.text[row])[DIVIDER_COLUMN] === DIVIDER;
			const zoneOf = (column: number) => framed ? zone(column) : 0;
			let col = 0;
			while (col < COLUMNS) {
				if (!CURSOR.has(mask[row][col])) {
					col++;
					continue;
				}
				const from = col;
				const start = zoneOf(col);
				while (col < COLUMNS && CURSOR.has(mask[row][col]) && zoneOf(col) === start) col++;
				const run: FieldPart = {grid, row, from, to: col};
				const marked = [...fields].filter(([, parts]) => parts.some(part => overlap(part, run)));
				if (marked.length > 1) {
					throw new Error(`the cursor in row ${row}, columns ${from} to ${col}${grid === 'map' ? ' of the map' : ''}, ` +
						`marks the fields ${marked.map(([id]) => id).join(' and ')}`);
				}
				if (marked.length === 1) {
					const [id, parts] = marked[0];
					const inRun = parts.filter(part => overlap(part, run));
					const widened: FieldPart = {
						grid, row, from: Math.min(from, ...inRun.map(p => p.from)), to: Math.max(col, ...inRun.map(p => p.to)),
					};
					const at = parts.indexOf(inRun[0]);
					fields.set(id, parts.flatMap((part, i) => i === at ? [widened] : inRun.includes(part) ? [] : [part]));
				}
			}
		}
	}
}

/** The map fields of a screen, and the field of each element of the map, by element index. */
export interface MapFields {
	ids: string[];
	owners: string[];
}

/**
 * Gives the elements of the map to the map fields of a screen description. Every element of the map must belong to
 * exactly one field.
 * @param elements the elements of the map the unit shows, in drawing order, by their descriptions; null for a screen
 * without a map
 * @return the map fields in the order of the definitions, and the field of each element
 * @throws Error `field <id>: ...` for a map locator that matches no element or more than one without `many`, for an
 * element claimed twice and for a map field on a screen without a map, and for a bad definition of any field;
 * `the element "<description>" of the map belongs to no field` for an element no field claims (all of them when there
 * are several)
 */
export function locateMapFields(defs: FieldDef[], elements: {draw: string}[] | null): MapFields {
	const ids: string[] = [];
	const owners: string[] = (elements ?? []).map(() => '');
	for (const field of fieldsOf(defs)) {
		if (!field.map) continue;
		const {id, finds} = field;
		inField(id, () => {
			if (elements === null) throw new Error('there is no map');
			for (const loc of finds) {
				// Without the global and sticky flags, so that the caller's lastIndex is neither read nor changed
				const re = new RegExp(loc.draw.source, loc.draw.flags.replace(/[gy]/g, ''));
				const found = elements.map((_, i) => i).filter(i => re.test(elements[i].draw));
				if (found.length === 0) throw new Error(`${loc.draw} matches no element of the map`);
				if (found.length > 1 && !loc.many) {
					const names = found.map(i => `"${elements[i].draw}"`).join(', ');
					throw new Error(`${loc.draw} matches ${found.length} elements of the map: ${names}`);
				}
				for (const i of found) {
					const what = `the element "${elements[i].draw}" of the map`;
					if (owners[i] === id) throw new Error(`${what} is claimed twice by the field`);
					if (owners[i] !== '') throw new Error(`${what} belongs to the fields ${owners[i]} and ${id}`);
					owners[i] = id;
				}
			}
			ids.push(id);
		});
	}
	const free = owners.flatMap((owner, i) => owner === '' ? [`"${elements![i].draw}"`] : []);
	if (free.length === 1) throw new Error(`the element ${free[0]} of the map belongs to no field`);
	if (free.length > 1) throw new Error(`the elements ${free.join(', ')} of the map belong to no field`);
	return {ids, owners};
}
