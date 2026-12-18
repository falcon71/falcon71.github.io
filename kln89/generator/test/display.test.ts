import {describe, expect, it} from 'vitest';
import {
	CELL_DOTS, COLUMNS, DISPLAY_DOTS, DOT_PX, MAP, PAGE_AREA_COLUMN, pageBarColumn, PAGE_TYPES, ROWS, STATUS_COLUMNS,
} from '../../src/lib/display';
import * as unit from '../../../vendor/kln89/kln89/src/Screen';
import {NAV4_HEIGHT, NAV4_WIDTH} from '../../../vendor/kln89/kln89/src/data/Nav4Geometry';

// No test holds PAGE_BAR (dot rows 37 and 38: $page-bar-dot-row of kln89/KLN89B.scss is 36, the row of the glyph's cell, and
// the glyph has its bar below the first dot row) and SHIFT_DOT_ROWS (the `4 +` of shiftedCellsBox in
// kln89/src/controls/map/Nav4Map.tsx) against the unit: the unit exports neither. MAP.left is held against
// PAGE_AREA_COLUMN * CELL_DOTS.w below.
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
});
