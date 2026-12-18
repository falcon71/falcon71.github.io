import {describe, expect, it} from 'vitest';
import {checkStable, mergeCycle, mergeLooks} from '../lib/capture.ts';
import type {ReadLook} from '../lib/capture.ts';

describe('mergeLooks', () => {
	it.each([
		['.', '.'], ['I', 'I'], ['U', 'U'], ['u', 'u'],
		['.B', 'b'], ['IB', 'i'], ['I.', 'i'], ['Uu', 'c'], ['UB', 'c'], ['UuB', 'c'],
	])('merges %s to %s', (seen, look) => expect(mergeLooks(new Set(Array.from(seen)) as Set<ReadLook>)).toBe(look));

	it('fails on a combination it does not know and names it', () => {
		expect(() => mergeLooks(new Set(['I', 'U']) as Set<ReadLook>)).toThrow('a cell showed the looks I and U during one blink cycle, which the capture cannot merge');
		expect(() => mergeLooks(new Set(['B']) as Set<ReadLook>)).toThrow('a cell showed the looks B during one blink cycle');
	});

	it('names three looks it cannot merge', () => {
		expect(() => mergeLooks(new Set(['.', 'U', 'B']) as Set<ReadLook>)).toThrow('a cell showed the looks ., U and B during one blink cycle');
	});
});

/** One read of a one-row screen: its text and its mask. */
function read(text: string, mask: string) {
	return {text: [text], mask: [mask]};
}

describe('mergeCycle', () => {
	it('keeps a steady cell', () => {
		const merged = mergeCycle([read('AB', '.I'), read('AB', '.I'), read('AB', '.I'), read('AB', '.I')]);
		expect(merged).toEqual({text: ['AB'], mask: [['.', 'I']]});
	});

	it('marks flashing text', () => {
		const merged = mergeCycle([read('K', '.'), read('K', '.'), read('K', '.'), read('K', 'B')]);
		expect(merged.mask).toEqual([['b']]);
	});

	it('marks a flashing cursor', () => {
		const merged = mergeCycle([read('K', 'U'), read('K', 'U'), read('K', 'U'), read('K', 'u')]);
		expect(merged.mask).toEqual([['c']]);
	});

	it('takes the characters of the last read', () => {
		const merged = mergeCycle([read('0:21', '....'), read('0:21', '....'), read('0:21', '....'), read('0:22', '....')]);
		expect(merged.text).toEqual(['0:22']);
	});

	it('merges every row and column on its own', () => {
		const grid = (a: string) => ({text: ['A', 'BC'], mask: ['.', `${a}I`]});
		const merged = mergeCycle([grid('.'), grid('.'), grid('.'), grid('B')]);
		expect(merged.mask).toEqual([['.'], ['b', 'I']]);
	});

	it('fails on a cell it cannot merge', () => {
		expect(() => mergeCycle([read('K', 'I'), read('K', 'U')])).toThrow('a cell showed the looks I and U');
	});

	it('throws when the reads differ in size', () => {
		expect(() => mergeCycle([read('AB', '..'), read('A', '.')])).toThrow(/size/);
		expect(() => mergeCycle([read('A', '.'), {text: ['A', 'B'], mask: ['.', '.']}])).toThrow(/size/);
	});
});

describe('checkStable', () => {
	it('accepts four equal reads', () => {
		const tick = {pageBar: 91, map: false};
		expect(checkStable([tick, tick, tick, tick])).toBeUndefined();
	});

	it('throws when the page bar moves during the cycle', () => {
		const nav = {pageBar: 91, map: false};
		const fpl = {pageBar: 106, map: false};
		expect(() => checkStable([nav, nav, fpl, fpl])).toThrow('the screen changed during the blink cycle: page bar 91 → 106');
	});

	it('throws when the map appears during the cycle', () => {
		const without = {pageBar: null, map: false};
		const withMap = {pageBar: null, map: true};
		expect(() => checkStable([without, without, without, withMap])).toThrow('the screen changed during the blink cycle: map false → true');
	});
});
