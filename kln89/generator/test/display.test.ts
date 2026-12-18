import {readFileSync} from 'node:fs';
import path from 'node:path';
import {describe, expect, it} from 'vitest';
import {
	CELL_DOTS, COLUMNS, DISPLAY_DOTS, DOT_PX, MAP, PAGE_AREA_COLUMN, PAGE_BAR, pageBarColumn, PAGE_TYPES, ROWS,
	SHIFT_DOT_ROWS, STATUS_COLUMNS,
} from '../../src/lib/display';
import * as unit from '../../../vendor/kln89/kln89/src/Screen';
import {NAV4_HEIGHT, NAV4_WIDTH} from '../../../vendor/kln89/kln89/src/data/Nav4Geometry';
import {shiftedCellsBox} from '../../../vendor/kln89/kln89/src/controls/map/Nav4Map';
import {UNIT} from '../lib/paths.ts';

// MAP.left is held against PAGE_AREA_COLUMN * CELL_DOTS.w below.

/** The dot rows of a glyph of the unit's font/matrix.glyphs, top first, `#` lit */
function glyphRows(name: string): string[] {
	const lines = readFileSync(path.join(UNIT, 'font', 'matrix.glyphs'), 'utf8').split(/\r?\n/);
	const header = lines.findIndex(line => line.split(/\s+/)[1] === name);
	if (header < 0) throw new Error(`no glyph ${name} in font/matrix.glyphs`);
	const rows = lines.slice(header + 1).filter(line => !line.startsWith(';'));
	return rows.slice(0, CELL_DOTS.h);
}

describe('the constants of the display', () => {
	it('are the unit\'s', () => {
		expect(COLUMNS).toBe(unit.COLUMNS);
		expect(ROWS).toBe(unit.ROWS);
		expect(STATUS_COLUMNS).toBe(unit.STATUS_COLUMNS);
		expect(PAGE_AREA_COLUMN).toBe(unit.PAGE_AREA_COLUMN);
		expect(DOT_PX.w).toBe(unit.DOT_WIDTH_PX);
		expect(DOT_PX.h).toBe(unit.DOT_HEIGHT_PX);
		expect(CELL_DOTS.w * DOT_PX.w).toBe(unit.CELL_WIDTH_PX);
		expect(CELL_DOTS.h * DOT_PX.h).toBe(unit.CELL_HEIGHT_PX);
		expect(unit.CELL_WIDTH_PX).toBe(35);
		expect(unit.CELL_HEIGHT_PX).toBe(54);
		expect(MAP.width).toBe(NAV4_WIDTH);
		expect(MAP.height).toBe(NAV4_HEIGHT);
	});

	it('hold together', () => {
		expect(DISPLAY_DOTS.w).toBe(COLUMNS * CELL_DOTS.w);
		expect(MAP.left).toBe(PAGE_AREA_COLUMN * CELL_DOTS.w);
		expect(MAP.left + MAP.width).toBe(DISPLAY_DOTS.w);
		expect(MAP.height).toBe(DISPLAY_DOTS.h);
	});

	it('have the unit\'s page types and page bar columns', () => {
		expect([...PAGE_TYPES]).toEqual([...unit.PAGE_TYPES]);
		for (const type of unit.PAGE_TYPES) expect(pageBarColumn(type), type).toBe(unit.pageBarColumn(type));
	});

	it('shift the map\'s text by the unit\'s dot rows', () => {
		// The second number of a box of shifted row 0 is its first dot row
		expect(SHIFT_DOT_ROWS).toBe(shiftedCellsBox(PAGE_AREA_COLUMN, PAGE_AREA_COLUMN, 0)[1]);
	});

	it('have the page bar on the unit\'s dot rows', () => {
		// The stylesheet places the cell of the bar's glyph on $page-bar-dot-row; the glyph's lit rows lie below its top
		const scss = readFileSync(path.join(UNIT, 'KLN89B.scss'), 'utf8');
		const match = /^\$page-bar-dot-row:\s*(\d+);/m.exec(scss);
		if (match === null) throw new Error('no $page-bar-dot-row in KLN89B.scss');
		const lit = glyphRows('page-bar').flatMap((row, r) => row.includes('#') ? [r] : []);
		expect(lit).toEqual(Array.from({length: PAGE_BAR.height}, (_, i) => lit[0] + i));
		expect(PAGE_BAR.row).toBe(Number(match[1]) + lit[0]);
	});
});
