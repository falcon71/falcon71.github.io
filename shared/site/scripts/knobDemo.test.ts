// @vitest-environment happy-dom
import {beforeEach, describe, expect, it, vi} from 'vitest';
import type {KnobPageGroup} from '../lib/knobDemo.ts';
import {mountKnobDemo} from './knobDemo.ts';

const tree: KnobPageGroup[] = [
	{name: 'A', pages: ['A 1', 'A 2', 'A 3'], optional: ['A 3']},
	{name: 'B', pages: ['B 1  ']},
];

let root: HTMLElement;
const show = vi.fn<(page: string, type: number) => void>();
const hit = (knob: string, dir: number) => root.querySelector(`.kln-knob-hit[data-knob="${knob}"][data-dir="${dir}"]`)!;
const click = (knob: string, dir: number) => hit(knob, dir).dispatchEvent(new MouseEvent('click', {bubbles: true}));
const grip = (knob: string) => root.querySelector<HTMLElement>(`[data-grip="${knob}"]`)!;
const texts = (selector: string) => [...root.querySelectorAll(selector)].map(e => e.textContent);

/** Sends the event and says whether its default was prevented */
function prevented(target: Element, event: Event): boolean {
	target.dispatchEvent(event);
	return event.defaultPrevented;
}

const key = (k: string) => new KeyboardEvent('keydown', {key: k, bubbles: true, cancelable: true});

beforeEach(() => {
	root = document.createElement('div');
	root.innerHTML = '<i data-label="0">A</i><i data-label="1">B</i><b data-grip="outer"></b><b data-grip="inner"></b>'
		+ ['outer', 'inner'].flatMap(knob => [-1, 1].map(dir => `<a class="kln-knob-hit" data-knob="${knob}" data-dir="${dir}"></a>`)).join('')
		+ '<ul class="kln-tree"></ul><p data-live></p>';
	show.mockReset();
	mountKnobDemo(root, {tree, start: 0, show});
});

describe('at the start', () => {
	it('shows the first page of the page type to start with', () => {
		expect(show.mock.calls).toEqual([['A 1', 0]]);
		expect(root.querySelector('[data-live]')!.textContent).toBe('A 1');
	});

	it('lights the label of the page type alone', () => {
		expect(texts('[data-label].is-current')).toEqual(['A']);
	});

	it('lists the page types, with the pages of the selected one', () => {
		expect(texts('.kln-tree > li > .kln-tree-name')).toEqual(['A', 'B']);
		expect(texts('.kln-tree-pages .kln-tree-name')).toEqual(['A 1', 'A 2', 'A 3']);
		expect(texts('.kln-tree-pages li.is-current')).toEqual(['A 1']);
		expect(texts('.kln-tree-pages li.is-optional')).toEqual(['A 3']);
	});
});

describe('a click on a half', () => {
	it('turns its knob one step, also twice in a row, and the grip of that knob alone', () => {
		click('inner', 1);
		click('inner', 1);
		expect(show).toHaveBeenLastCalledWith('A 3', 0);
		expect(texts('.kln-tree-pages li.is-current')).toEqual(['A 3']);
		expect(grip('inner').style.transform).toBe('rotate(24deg)');
		expect(grip('outer').style.transform).toBe('');
	});

	it('turns counterclockwise on the other half', () => {
		click('inner', -1);
		expect(show).toHaveBeenLastCalledWith('A 3', 0);
		expect(grip('inner').style.transform).toBe('rotate(-12deg)');
	});

	it('moves the label, the tree and the spoken page name with the outer knob', () => {
		click('outer', 1);
		expect(show).toHaveBeenLastCalledWith('B 1  ', 1);
		expect(texts('[data-label].is-current')).toEqual(['B']);
		expect(texts('.kln-tree > li.is-current > .kln-tree-name')).toEqual(['B']);
		expect(root.querySelector('.kln-tree-pages')).toBeNull();
		expect(root.querySelector('[data-live]')!.textContent).toBe('B 1');
	});

	it('selects no text on a double click, and leaves a single press alone', () => {
		const press = (detail: number) => new MouseEvent('mousedown', {detail, bubbles: true, cancelable: true});
		expect(prevented(hit('inner', 1), press(2))).toBe(true);
		expect(prevented(hit('inner', 1), press(1))).toBe(false);
	});
});

describe('the keyboard', () => {
	it('turns one step with Enter and with Space, without scrolling the page', () => {
		expect(prevented(hit('inner', 1), key('Enter'))).toBe(true);
		expect(show).toHaveBeenLastCalledWith('A 2', 0);
		expect(prevented(hit('inner', 1), key(' '))).toBe(true);
		expect(show).toHaveBeenLastCalledWith('A 3', 0);
	});

	it('leaves other keys alone', () => {
		expect(prevented(hit('inner', 1), key('Tab'))).toBe(false);
		expect(show).toHaveBeenCalledTimes(1);
	});
});
