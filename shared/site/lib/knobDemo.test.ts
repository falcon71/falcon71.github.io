import {describe, expect, it} from 'vitest';
import {initialState, statusName, treeView, turn, type Knob, type KnobPageGroup, type KnobState} from './knobDemo.ts';

const A = 0, B = 1, C = 2;
const tree: KnobPageGroup[] = [
	{name: 'A', pages: ['A 1', 'A 2', 'A 3'], optional: ['A 3']},
	{name: 'B', pages: ['B 1', 'B 2'], startsOver: true},
	{name: 'C', pages: ['C 1  ']},
];

const walk = (from: KnobState, ...steps: [Knob, 1 | -1][]) => steps.reduce((s, [knob, dir]) => turn(s, tree, knob, dir), from);
/** The page shown after the steps, from the first page of a page type */
const shown = (type: number, ...steps: [Knob, 1 | -1][]) => statusName(walk(initialState(tree, type), ...steps), tree);

describe('turn', () => {
	it('wraps the outer knob at both ends', () => {
		expect(shown(C, ['outer', 1])).toBe('A 1');
		expect(shown(A, ['outer', -1])).toBe('C 1  ');
	});

	it('wraps the inner knob at both ends of the page type', () => {
		expect(shown(A, ['inner', -1])).toBe('A 3');
		expect(shown(A, ['inner', -1], ['inner', 1])).toBe('A 1');
	});

	it('brings a page type back with the page last used in it', () => {
		expect(shown(A, ['inner', 1], ['inner', 1], ['outer', 1], ['outer', -1])).toBe('A 3');
	});

	it('brings a page type that starts over back on its first page, from either side', () => {
		expect(shown(B, ['inner', 1], ['outer', 1], ['outer', -1])).toBe('B 1');
		expect(shown(B, ['inner', 1], ['outer', -1], ['outer', 1])).toBe('B 1');
	});

	it('walks the pages of a page type that starts over', () => {
		expect(shown(B, ['inner', 1])).toBe('B 2');
	});

	it('leaves the state it was given unchanged, also when it leaves a page type that starts over', () => {
		const before = walk(initialState(tree, B), ['inner', 1]);
		const copy = structuredClone(before);
		turn(before, tree, 'outer', 1);
		// Compared after each turn: the two would undo each other's change
		expect(before).toEqual(copy);
		turn(before, tree, 'inner', 1);
		expect(before).toEqual(copy);
	});
});

describe('treeView', () => {
	it('opens the selected page type alone and marks its current and its optional page', () => {
		expect(treeView(walk(initialState(tree, A), ['inner', 1]), tree)).toEqual([
			{
				name: 'A', current: true, pages: [
					{name: 'A 1', current: false, optional: false},
					{name: 'A 2', current: true, optional: false},
					{name: 'A 3', current: false, optional: true},
				],
			},
			{name: 'B', current: false, pages: []},
			{name: 'C', current: false, pages: []},
		]);
	});

	it('gives a page type of one page no pages', () => {
		expect(treeView(initialState(tree, C), tree)[C]).toEqual({name: 'C', current: true, pages: []});
	});
});
