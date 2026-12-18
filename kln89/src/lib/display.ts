// The constants of the KLN 89's display. The generator, the screen file and the site use them, so this module has no
// imports: the site builds without the submodule. kln89/generator/test/display.test.ts holds them against the unit.

/** The cells of a text row */
export const COLUMNS = 23;
/** The text rows of the display */
export const ROWS = 4;
/** The cells of the status column on the left */
export const STATUS_COLUMNS = 6;
/** The first cell of the page area, right of the divider */
export const PAGE_AREA_COLUMN = 7;

/** The size of a cell in dots */
export const CELL_DOTS = {w: 7, h: 9} as const;
/** The size of a dot on the panel in pixels */
export const DOT_PX = {w: 5, h: 6} as const;
/** The size of the display in dots: 23 cells wide, 4 text rows and the page bar below them */
export const DISPLAY_DOTS = {w: 161, h: 40} as const;

/** The map of NAV 4 in dots: its left edge is the first cell of the page area */
export const MAP = {left: 49, width: 112, height: 40} as const;
/** The dot rows the text of the map page is shifted down by, so that its grid starts at dot row 4 */
export const SHIFT_DOT_ROWS = 4;

/** The page bar below the text rows: its first dot row, and its width and height in dots */
export const PAGE_BAR = {row: 37, width: 7, height: 2} as const;

/** The page types, in the order of their names on the bezel below the display */
export const PAGE_TYPES = ['APT', 'VOR', 'NDB', 'INT', 'USR', 'ACT', 'NAV', 'FPL', 'CAL', 'SET', 'OTH'] as const;
export type PageType = typeof PAGE_TYPES[number];

/** The dot column where the page bar of a page type starts: the bars are 15 dot columns apart */
export function pageBarColumn(type: PageType): number {
	return 1 + 15 * PAGE_TYPES.indexOf(type);
}
