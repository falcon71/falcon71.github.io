import {describe, expect, it} from 'vitest';
import {initialState, statusName} from '../../../shared/site/lib/knobDemo.ts';
import {pageTree} from '../data/pageTree.ts';
import {PAGE_TYPES} from './display.ts';
import {demoTree, START, statusCells} from './knobDemo.ts';

describe('the page tree of the knob demo', () => {
	it('has the page types in the order of their names below the display', () => {
		expect(demoTree.map(g => g.name)).toEqual([...PAGE_TYPES]);
	});

	it('leaves out USR 0, which the knob does not stop on, and leaves it in the tree of the manual', () => {
		expect(demoTree.find(g => g.name === 'USR')!.pages).toEqual(['USR 1', 'USR 2', 'USR 3']);
		expect(pageTree.find(g => g.name === 'USR')!.pages).toContain('USR 0');
	});

	it('lets ACT alone start over', () => {
		expect(demoTree.filter(g => g.startsOver).map(g => g.name)).toEqual(['ACT']);
	});

	it('starts on NAV 1', () => {
		expect(statusName(initialState(demoTree, START), demoTree)).toBe('NAV 1');
	});
});

describe('statusCells', () => {
	it('fills the status column, so that the divider stays in its place', () => {
		expect(statusCells('NAV 1')).toBe('NAV 1 ');
		expect(statusCells('SET 12')).toBe('SET 12');
		for (const page of demoTree.flatMap(g => g.pages)) expect(statusCells(page), page).toHaveLength(6);
	});
});
