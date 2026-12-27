/**
 * The page types of the unit in the order of the outer knob, which is that of their names below the display, and the
 * pages of each in the order of the inner knob. A page name is written as the manual writes it: "NAV 1", "SET 10".
 *
 * The page links read it. generator/test/pageTree.capture.test.ts holds it against the unit. The chapters of the page
 * reference stand in this order in the sidebar, by the `sidebar.order` of each.
 */
export interface PageGroup {
	name: string;
	pages: string[];
	/** Pages that exist only in some installations */
	optional?: string[];
}

const numbered = (name: string, from: number, to: number) =>
	Array.from({ length: to - from + 1 }, (_, i) => `${name} ${from + i}`);

export const pageTree: PageGroup[] = [
	{ name: 'APT', pages: numbered('APT', 1, 8), optional: ['APT 8'] },
	{ name: 'VOR', pages: numbered('VOR', 1, 2) },
	{ name: 'NDB', pages: numbered('NDB', 1, 2) },
	{ name: 'INT', pages: numbered('INT', 1, 2) },
	// USR 0 stands in for another USR page while there is no waypoint to show; the knob does not count it as a page of its own
	{ name: 'USR', pages: numbered('USR', 0, 3) },
	// One stop of the outer knob that shows the pages of the active waypoint's type: up to ACT 8 for an airport
	{ name: 'ACT', pages: numbered('ACT', 1, 8), optional: ['ACT 8'] },
	{ name: 'NAV', pages: numbered('NAV', 1, 4) },
	{ name: 'FPL', pages: numbered('FPL', 0, 25) },
	{ name: 'CAL', pages: numbered('CAL', 1, 8) },
	{ name: 'SET', pages: numbered('SET', 1, 12) },
	// The fuel pages are OTH 7 to OTH 10. The two air data pages follow the last page there is: OTH 11 and OTH 12 with
	// the fuel pages, OTH 7 and OTH 8 without them
	{ name: 'OTH', pages: numbered('OTH', 1, 12), optional: numbered('OTH', 7, 12) },
];

/**
 * Page types that no knob reaches: the ALT button opens the ALT pages. The status column shows more names of pages outside
 * the tree, which have no chapter and are not listed: SUA 1, SUA 2, FSS 1 and CTR of the nearest lists, DIR of the
 * Direct To page and SAV of the page that saves the position. The text links the Operation page that explains them.
 */
export const offKnobTree: PageGroup[] = [{ name: 'ALT', pages: numbered('ALT', 1, 2) }];
