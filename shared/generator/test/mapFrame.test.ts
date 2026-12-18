import {describe, expect, it} from 'vitest';
import {blocksOf, checkCoverage, FrameElements, pointNamer, type MapElement} from '../mapFrame.ts';

const map = (...rows: string[]) => rows.join('\n') + '\n';

describe('FrameElements', () => {
	it('gives a pixel to the element that turned it on and takes it from its owner when it turns off', () => {
		const frame = new FrameElements(3, 2);
		frame.add('a', map('...', '...'), map('##.', '...'));
		frame.add('b', map('##.', '...'), map('###', '..#'));
		frame.add('c', map('###', '..#'), map('#.#', '...'));
		expect(frame.finish()).toEqual<MapElement[]>([{draw: 'a', pixels: [[0, 0]]}, {draw: 'b', pixels: [[2, 0]]}]);
	});

	it('takes a dot that a later element darkens from its owner, and leaves out an element without dots', () => {
		const f = new FrameElements(3, 1);
		f.add('line A B', '...\n', '###\n');
		f.add('icon x', '###\n', '#.#\n');
		f.add('icon x', '#.#\n', '###\n');
		expect(f.finish()).toEqual([{draw: 'line A B', pixels: [[0, 0], [2, 0]]}, {draw: 'icon x', pixels: [[1, 0]]}]);
	});

	it('numbers repeated descriptions after leaving out the elements without pixels', () => {
		const frame = new FrameElements(3, 1);
		frame.add('x', map('...'), map('...'));
		frame.add('x', map('...'), map('#..'));
		frame.add('y', map('#..'), map('##.'));
		frame.add('x', map('##.'), map('###'));
		expect(frame.finish().map(e => e.draw)).toEqual(['x', 'y', 'x #2']);
	});

	it('numbers a description that repeats among the visible elements', () => {
		const f = new FrameElements(2, 1);
		f.add('icon x', '..\n', '#.\n');
		f.add('icon x', '#.\n', '##\n');
		expect(f.finish().map(e => e.draw)).toEqual(['icon x', 'icon x #2']);
	});

	it('rejects a read of another size', () => {
		expect(() => new FrameElements(3, 1).add('x', map('....'), map('...'))).toThrow('3 x 1');
	});
});

describe('blocksOf', () => {
	it('lights the pixels of the elements on a dark map', () => {
		expect(blocksOf(3, 2, [{draw: 'a', pixels: [[0, 0]]}, {draw: 'b', pixels: [[2, 1], [1, 1]]}])).toBe(map('#..', '.##'));
	});
});

describe('checkCoverage', () => {
	const elements: MapElement[] = [{draw: 'a', pixels: [[0, 0]]}, {draw: 'b', pixels: [[2, 1]]}];

	it('accepts elements that light exactly the pixels of the map', () => {
		expect(checkCoverage(map('#..', '..#'), elements)).toBeUndefined();
	});

	it('names a lit pixel no element lit and a dark pixel an element lit', () => {
		expect(() => checkCoverage(map('#.#', '..#'), elements)).toThrow('the map pixel 2,0 is lit');
		expect(() => checkCoverage(map('#..', '...'), elements)).toThrow('the map pixel 2,1 is dark');
	});

	it('names the first dot the elements do not account for', () => {
		expect(() => checkCoverage('##\n', [{draw: 'a', pixels: [[0, 0]]}])).toThrow('the map pixel 1,0 is lit, but no drawing call of the last frame lit it');
		expect(() => checkCoverage('#.\n', [{draw: 'a', pixels: [[0, 0], [1, 0]]}])).toThrow('the map pixel 1,0 is dark, but a drawing call of the last frame lit it');
	});

	it('does not compare the pixels it is told are hidden', () => {
		const hidden = (x: number, y: number) => x === 2;
		expect(checkCoverage(map('#.#', '...'), elements, hidden)).toBeUndefined();
		expect(() => checkCoverage(map('..#', '..#'), elements, hidden)).toThrow('the map pixel 0,0 is dark');
	});
});

describe('pointNamer', () => {
	it('names a point after the first place it equals', () => {
		const name = pointNamer([{name: 'KSEA', lat: 47.45, lon: -122.31}]);
		expect(name({lat: 47.45, lon: -122.31})).toBe('KSEA');
		expect(name({lat: 47.1172, lon: -122.3118})).toBe('47.1172,-122.3118');
	});

	it('takes the first of two places at the same point, and a point within 1e-6 degrees of one', () => {
		const name = pointNamer([{name: 'KSEA', lat: 47.45, lon: -122.31}, {name: 'SEA', lat: 47.45, lon: -122.31}]);
		expect(name({lat: 47.45 + 5e-7, lon: -122.31 - 5e-7})).toBe('KSEA');
		expect(name({lat: 47.45 + 2e-6, lon: -122.31})).toBe('47.4500,-122.3100');
	});

	it('writes every point as lat,lon with 4 decimals without places', () => {
		expect(pointNamer([])({lat: -33.94612, lon: 151.17722})).toBe('-33.9461,151.1772');
	});
});
