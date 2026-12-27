/**
 * What the knob demo of this site gives to the shared one (shared/site/scripts/knobDemo.ts): the page tree as the knobs walk
 * it, and the page name as the status column shows it. generator/test/knobDemo.capture.test.ts holds the walk against the
 * unit.
 */
import type {KnobPageGroup} from '../../../shared/site/lib/knobDemo.ts';
import {pageTree} from '../data/pageTree.ts';
import {STATUS_COLUMNS} from './display.ts';

/** Shown in place of another USR page while there is no user waypoint; the knob does not stop on it */
const NO_STOP = 'USR 0';

/**
 * The page types in the order of the outer knob, each with the pages the inner knob stops on. Selecting ACT always shows
 * its first page.
 */
export const demoTree: KnobPageGroup[] = pageTree.map(group => ({
	...group,
	pages: group.pages.filter(page => page !== NO_STOP),
	startsOver: group.name === 'ACT',
}));

/** The page type the demo starts on */
export const START = demoTree.findIndex(group => group.name === 'NAV');

/** The page name in the cells of the status column */
export const statusCells = (page: string): string => page.padEnd(STATUS_COLUMNS);
