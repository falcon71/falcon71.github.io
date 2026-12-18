import {describe, expect, it} from 'vitest';
import {extendToCursor, locateFields, locateMapFields, type FieldDef} from '../lib/fields.ts';
import type {CellLook} from '../../src/lib/screenFile.ts';

// Status column cells 0-5, divider cell 6, page area cells 7-22
const text = ['12.3nm|KPDX \u2192 KSEA     ', '  95kt|                ', '   Leg|DTK 345\u00B0 TK 344\u00B0', 'NAV 1 |>345\u00B0To     0:07'].map(r => r.padEnd(23, ' '));
const screen = {text, map: null};
// The same rows under a map: the shifted grid carries text in the cells 7-22
const mapText = ['       RNG 10       ', '       KSEA         ', '                    ', '       E    W       '].map(r => r.padEnd(23, ' '));
const withMap = {text, map: {text: mapText}};

function locate(defs: FieldDef[], on: {text: string[]; map: {text: string[]} | null} = screen) {
	return locateFields(on, defs);
}

describe('locateFields', () => {
	it('finds a regex in its area', () => {
		expect(locateFields(screen, [{id: 'dtk', find: {re: /DTK \d{3}\u00B0/, area: 'P'}}]).get('dtk')).toEqual([{grid: 'text', row: 2, from: 7, to: 15}]);
		expect(locateFields(screen, [{id: 'page', find: {re: /NAV 1/, area: 'S'}}]).get('page')).toEqual([{grid: 'text', row: 3, from: 0, to: 5}]);
	});

	it('takes a place by the columns of its area', () => {
		expect(locateFields(screen, [{id: 'from', find: {area: 'P', row: 0, from: 0, to: 4}}]).get('from')).toEqual([{grid: 'text', row: 0, from: 7, to: 11}]);
	});

	it('fails on a regex that matches twice or not at all', () => {
		expect(() => locateFields(screen, [{id: 'deg', find: /\d{3}\u00B0/}])).toThrow('field deg: /\\d{3}\\u00B0/ matches 3 times');
		expect(() => locateFields(screen, [{id: 'x', find: /XTK/}])).toThrow('field x: /XTK/ matches nothing');
	});

	it('says on a full-screen page that a regex without an area searches no whole row', () => {
		const full = {text: ['34.5 nm                ', 'Baro:29.92"  Alt   -1ft', 'RMI 130\u00B0     OBS ---\u00B0  ', 'ANNUN ON     Pass  Ok? '], map: null};
		const message = (f: () => unknown) => {
			try {
				f();
			} catch (e) {
				return (e as Error).message;
			}
			return null;
		};
		// 29.92" lies in cells 5 to 10, across the cell of the divider
		expect(message(() => locateFields(full, [{id: 'baro', find: /29\.92"/}]))).toBe('field baro: /29\\.92"/ matches nothing; ' +
			"this screen has no divider in cell 6, a full-screen page, whose rows only a regex with area: 'F' searches");
		expect(locateFields(full, [{id: 'baro', find: {re: /29\.92"/, area: 'F'}}]).get('baro')).toEqual([{grid: 'text', row: 1, from: 5, to: 11}]);
		// A screen with the divider keeps the short message
		expect(message(() => locateFields(screen, [{id: 'x', find: /XTK/}]))).toBe('field x: /XTK/ matches nothing');
	});

	it('fails on the area M without a map', () => {
		expect(() => locateFields(screen, [{id: 'range', find: {re: /\d+/, area: 'M'}}])).toThrow('field range: area M does not exist on a screen without a map');
		expect(() => locateFields(screen, [{id: 'range', find: {area: 'M', row: 0}}])).toThrow('field range: area M does not exist on a screen without a map');
	});

	it('finds a regex without an area in the status column and the page area', () => {
		expect(locate([{id: 'range', find: /12\.3nm/}]).get('range')).toEqual([{grid: 'text', row: 0, from: 0, to: 6}]);
		expect(locate([{id: 'to', find: /KSEA/}]).get('to')).toEqual([{grid: 'text', row: 0, from: 14, to: 18}]);
	});

	it('does not cross the divider', () => {
		expect(() => locate([{id: 'x', find: /nm\|/}])).toThrow('field x: /nm\\|/ matches nothing');
		expect(() => locate([{id: 'x', find: /nm\s+KPDX/}])).toThrow('field x: /nm\\s+KPDX/ matches nothing');
	});

	it('does not cross rows', () => {
		expect(() => locate([{id: 'x', find: /KSEA\s+95kt/}])).toThrow('matches nothing');
	});

	it('counts every match in a row', () => {
		expect(() => locate([{id: 'k', find: /K/}])).toThrow('field k: /K/ matches 4 times');
		expect(() => locate([{id: 'k', find: {re: /K/, area: 'P', row: 0}}])).toThrow('matches 2 times');
	});

	it('never searches the whole row without being told', () => {
		// "nm|KPDX" exists only across the divider, which the area F spans
		expect(locate([{id: 'x', find: {re: /nm\|KPDX/, area: 'F'}}]).get('x')).toEqual([{grid: 'text', row: 0, from: 4, to: 11}]);
		expect(() => locate([{id: 'x', find: /nm\|KPDX/}])).toThrow('matches nothing');
	});

	it('restricts a regex to a row', () => {
		expect(locate([{id: 'to', find: {re: /KSEA/, area: 'P', row: 0}}]).get('to')).toEqual([{grid: 'text', row: 0, from: 14, to: 18}]);
		expect(() => locate([{id: 'to', find: {re: /KSEA/, area: 'P', row: 1}}])).toThrow('field to: /KSEA/ matches nothing');
	});

	it('does not search the page area for a regex that names the status column', () => {
		expect(() => locate([{id: 'f', find: {re: /KSEA/, area: 'S'}}])).toThrow('matches nothing');
	});

	it('keeps the flags of a regex and ignores its lastIndex', () => {
		const re = /ksea/gi;
		re.lastIndex = 15;
		expect(locate([{id: 'to', find: re}]).get('to')).toEqual([{grid: 'text', row: 0, from: 14, to: 18}]);
		expect(re.lastIndex).toBe(15);
	});

	it('rejects a regex that matches the empty string', () => {
		expect(() => locate([{id: 'e', find: /x*/}])).toThrow('field e: /x*/ matches an empty string');
	});

	it('covers a trimmed row', () => {
		expect(locate([{id: 'route', find: {area: 'P', row: 0}}]).get('route')).toEqual([{grid: 'text', row: 0, from: 7, to: 18}]);
		expect(locate([{id: 'gs', find: {area: 'S', row: 1}}]).get('gs')).toEqual([{grid: 'text', row: 1, from: 2, to: 6}]);
	});

	it('trims a row on the first and last non-blank cell of the area', () => {
		const rows = ['   X  |   Z  W    '.padEnd(23), '', '', ''].map(r => r.padEnd(23));
		expect(locate([{id: 's', find: {area: 'S', row: 0}}], {text: rows, map: null}).get('s')).toEqual([{grid: 'text', row: 0, from: 3, to: 4}]);
		expect(locate([{id: 'p', find: {area: 'P', row: 0}}], {text: rows, map: null}).get('p')).toEqual([{grid: 'text', row: 0, from: 10, to: 14}]);
	});

	it('keeps explicit columns', () => {
		const fields = locate([{id: 'a', find: {area: 'S', row: 0, from: 2, to: 5}}, {id: 'b', find: {area: 'P', row: 2, from: 4, to: 6}}]);
		expect(fields.get('a')).toEqual([{grid: 'text', row: 0, from: 2, to: 5}]);
		expect(fields.get('b')).toEqual([{grid: 'text', row: 2, from: 11, to: 13}]);
	});

	it('keeps explicit columns of a blank row', () => {
		expect(locate([{id: 'a', find: {area: 'P', row: 1, from: 0, to: 3}}]).get('a')).toEqual([{grid: 'text', row: 1, from: 7, to: 10}]);
	});

	it('takes the edge of the area for a missing column', () => {
		const fields = locate([{id: 'a', find: {area: 'P', row: 1, from: 4}}, {id: 'b', find: {area: 'S', row: 1, to: 1}}]);
		expect(fields.get('a')).toEqual([{grid: 'text', row: 1, from: 11, to: 23}]);
		expect(fields.get('b')).toEqual([{grid: 'text', row: 1, from: 0, to: 1}]);
	});

	it('rejects a blank row', () => {
		expect(() => locate([{id: 'blank', find: {area: 'P', row: 1}}])).toThrow('field blank: row 1 of area P is blank');
	});

	it('rejects columns outside the area', () => {
		expect(() => locate([{id: 'a', find: {area: 'S', row: 0, from: 3, to: 7}}])).toThrow('field a: columns 3 to 7 are outside the 6 columns of area S');
		expect(() => locate([{id: 'a', find: {area: 'P', row: 0, from: 0, to: 17}}])).toThrow('field a: columns 0 to 17 are outside the 16 columns of area P');
		expect(() => locate([{id: 'a', find: {area: 'P', row: 0, from: 5, to: 5}}])).toThrow('field a:');
		expect(() => locate([{id: 'a', find: {area: 'P', row: 0, from: -1, to: 5}}])).toThrow('field a:');
		expect(() => locate([{id: 'a', find: {area: 'P', row: 0, from: 1.5, to: 5}}])).toThrow('field a:');
	});

	it('rejects a row outside the area', () => {
		expect(() => locate([{id: 'a', find: {area: 'P', row: 4}}])).toThrow('field a: row 4 is outside the 4 rows of area P');
		expect(() => locate([{id: 'a', find: {area: 'P', row: -1}}])).toThrow('field a:');
		expect(() => locate([{id: 'a', find: {area: 'S', row: 0.5}}])).toThrow('field a:');
		expect(() => locate([{id: 'a', find: {re: /KSEA/, area: 'P', row: 4}}])).toThrow('field a:');
	});

	it('needs a row for a place', () => {
		expect(() => locate([{id: 'a', find: {area: 'P'}}])).toThrow('field a: area P needs a row');
	});

	it('needs an area for a row', () => {
		expect(() => locate([{id: 'a', find: {re: /KSEA/, row: 0}}])).toThrow('field a: /KSEA/ names a row but no area');
	});

	it('addresses the whole row with the area F', () => {
		expect(locate([{id: 'row', find: {area: 'F', row: 3}}]).get('row')).toEqual([{grid: 'text', row: 3, from: 0, to: 23}]);
		expect(locate([{id: 'cells', find: {area: 'F', row: 3, from: 4, to: 10}}]).get('cells')).toEqual([{grid: 'text', row: 3, from: 4, to: 10}]);
		const rows = ['', '', '  MSG   ', ''].map(r => r.padEnd(23));
		expect(locate([{id: 'msg', find: {area: 'F', row: 2}}], {text: rows, map: null}).get('msg')).toEqual([{grid: 'text', row: 2, from: 2, to: 5}]);
		expect(() => locate([{id: 'a', find: {area: 'F', row: 0, from: 0, to: 24}}])).toThrow('field a: columns 0 to 24 are outside the 23 columns of area F');
	});

	it('rejects overlap', () => {
		expect(() => locate([{id: 'a', find: {area: 'P', row: 2}}, {id: 'b', find: {area: 'P', row: 2, from: 10, to: 11}}]))
			.toThrow('field b: overlaps field a');
		expect(() => locate([{id: 'a', find: {area: 'P', row: 2, from: 4, to: 8}}, {id: 'b', find: {area: 'P', row: 2, from: 0, to: 5}}]))
			.toThrow('field b: overlaps field a');
		expect(() => locate([{id: 'a', find: {area: 'P', row: 2, from: 4, to: 8}}, {id: 'b', find: {area: 'F', row: 2}}]))
			.toThrow('field b: overlaps field a');
	});

	it('accepts touching fields and fields on different rows', () => {
		const fields = locate([
			{id: 'a', find: {area: 'P', row: 2, from: 0, to: 5}}, {id: 'b', find: {area: 'P', row: 2, from: 5, to: 8}},
			{id: 'c', find: {area: 'P', row: 3, from: 0, to: 8}},
		]);
		expect([...fields.keys()]).toEqual(['a', 'b', 'c']);
	});

	it('rejects the overlap of two parts of one field', () => {
		expect(() => locate([{id: 'a', find: [{area: 'P', row: 2, from: 0, to: 5}, {area: 'P', row: 2, from: 4, to: 8}]}]))
			.toThrow('field a: overlaps itself');
	});

	it('joins parts', () => {
		const fields = locate([{id: 'both', find: [/KSEA/, /DTK \d+/, {area: 'S', row: 2, from: 0, to: 3}]}]);
		expect(fields.get('both')).toEqual([
			{grid: 'text', row: 0, from: 14, to: 18}, {grid: 'text', row: 2, from: 7, to: 14}, {grid: 'text', row: 2, from: 0, to: 3},
		]);
	});

	it('names the field that fails in a joined field', () => {
		expect(() => locate([{id: 'j', find: [/KSEA/, /nothing/]}])).toThrow('field j: /nothing/ matches nothing');
	});

	it('keeps the order of the definitions', () => {
		const fields = locate([{id: 'z', find: /KSEA/}, {id: 'a', find: /DTK/}]);
		expect([...fields.keys()]).toEqual(['z', 'a']);
	});

	it('rejects bad and duplicate ids', () => {
		expect(() => locate([{id: 'Upper', find: /DTK/}])).toThrow('field Upper:');
		expect(() => locate([{id: 'has space', find: /DTK/}])).toThrow('field has space:');
		expect(() => locate([{id: '', find: /DTK/}])).toThrow('field :');
		expect(() => locate([{id: 'a-1', find: /DTK/}, {id: 'a-1', find: /KSEA/}])).toThrow('field a-1: is defined twice');
		expect(locate([{id: 'a-1', find: /DTK/}]).has('a-1')).toBe(true);
	});

	it('rejects an empty list of locators', () => {
		expect(() => locate([{id: 'a', find: []}])).toThrow('field a: has no locator');
	});

	it('rejects a text that is not 4 rows of 23 characters', () => {
		expect(() => locate([], {text: text.slice(0, 3), map: null})).toThrow('text must have 4 rows of 23 characters, not 3 rows');
		expect(() => locate([], {text: [...text.slice(0, 3), 'short'], map: null})).toThrow('text row 3 has 5 characters instead of 23');
		expect(() => locate([], {text, map: {text: mapText.slice(0, 2)}})).toThrow('map text must have 4 rows of 23 characters, not 2 rows');
		expect(() => locate([], {text, map: {text: [...mapText.slice(0, 3), 'short']}})).toThrow('map text row 3 has 5 characters instead of 23');
	});

	describe('with a map', () => {
		it('finds a regex in the shifted grid by its area', () => {
			expect(locate([{id: 'range', find: {re: /RNG \d+/, area: 'M'}}], withMap).get('range')).toEqual([{grid: 'map', row: 0, from: 7, to: 13}]);
		});

		it('finds a regex without an area in the shifted grid when only the map has it', () => {
			expect(locate([{id: 'range', find: /RNG/}], withMap).get('range')).toEqual([{grid: 'map', row: 0, from: 7, to: 10}]);
			expect(() => locate([{id: 'range', find: /RNG/}])).toThrow('field range: /RNG/ matches nothing');
		});

		it('counts the matches of all searched grids together', () => {
			expect(() => locate([{id: 'ident', find: /KSEA/}], withMap)).toThrow('field ident: /KSEA/ matches 2 times');
		});

		it('takes a place by the columns of the shifted grid', () => {
			expect(locate([{id: 'ident', find: {area: 'M', row: 1}}], withMap).get('ident')).toEqual([{grid: 'map', row: 1, from: 7, to: 11}]);
			expect(locate([{id: 'e', find: {area: 'M', row: 3, from: 0, to: 2}}], withMap).get('e')).toEqual([{grid: 'map', row: 3, from: 7, to: 9}]);
			expect(() => locate([{id: 'a', find: {area: 'M', row: 3, from: 0, to: 17}}], withMap)).toThrow('field a: columns 0 to 17 are outside the 16 columns of area M');
		});

		it('does not let a text field and a map field overlap on the same cells of different grids', () => {
			const fields = locate([{id: 'text', find: {area: 'P', row: 0, from: 0, to: 4}}, {id: 'shifted', find: {area: 'M', row: 0, from: 0, to: 4}}], withMap);
			expect(fields.get('text')).toEqual([{grid: 'text', row: 0, from: 7, to: 11}]);
			expect(fields.get('shifted')).toEqual([{grid: 'map', row: 0, from: 7, to: 11}]);
		});

		it('rejects overlap on the shifted grid', () => {
			expect(() => locate([{id: 'a', find: {area: 'M', row: 1}}, {id: 'b', find: {area: 'M', row: 1, from: 3, to: 5}}], withMap))
				.toThrow('field b: overlaps field a');
		});
	});
});

describe('locateMapFields', () => {
	const elements = [{draw: 'line KPDX KSEA'}, {draw: 'icon \u25A0 at 60,10'}, {draw: 'icon \u25A0 at 80,30'}];
	const defs = [{id: 'route', find: {map: true as const, draw: /^line /}}, {id: 'waypoints', find: {map: true as const, draw: /^icon \u25A0/, many: true}}];

	it('claims map elements by their description', () => {
		expect(locateMapFields(defs, elements)).toEqual({ids: ['route', 'waypoints'], owners: ['route', 'waypoints', 'waypoints']});
		expect(() => locateMapFields(defs.slice(1), elements)).toThrow('the element "line KPDX KSEA" of the map belongs to no field');
		expect(() => locateMapFields([{id: 'w', find: {map: true as const, draw: /^icon/}}, defs[0]], elements)).toThrow('field w: /^icon/ matches 2 elements of the map');
		expect(() => locateMapFields([...defs, {id: 'again', find: {map: true as const, draw: /^line /}}], elements)).toThrow('belongs to the fields route and again');
		expect(() => locateMapFields(defs, null)).toThrow('field route: there is no map');
	});

	it('names the elements a wrong match found', () => {
		expect(() => locateMapFields([{id: 'w', find: {map: true as const, draw: /^icon/}}, defs[0]], elements))
			.toThrow('field w: /^icon/ matches 2 elements of the map: "icon \u25A0 at 60,10", "icon \u25A0 at 80,30"');
	});

	it('joins the elements of several locators of one field', () => {
		const joined = [{id: 'all', find: [{map: true as const, draw: /^line/}, {map: true as const, draw: /^icon/, many: true}]}];
		expect(locateMapFields(joined, elements)).toEqual({ids: ['all'], owners: ['all', 'all', 'all']});
	});

	it('requires at least one element, with or without many', () => {
		expect(() => locateMapFields([{id: 'n', find: {map: true as const, draw: /^nothing/}}], elements))
			.toThrow('field n: /^nothing/ matches no element of the map');
		expect(() => locateMapFields([{id: 'n', find: {map: true as const, draw: /^nothing/, many: true}}], elements))
			.toThrow('field n: /^nothing/ matches no element of the map');
	});

	it('ignores the flags and lastIndex of a global regex', () => {
		const re = /^line /g;
		re.lastIndex = 3;
		const found = locateMapFields([{id: 'route', find: {map: true as const, draw: re}}, defs[1]], elements);
		expect(found.owners[0]).toBe('route');
		expect(re.lastIndex).toBe(3);
	});

	it('rejects a field mixing text and map locators, in either order', () => {
		expect(() => locateMapFields([{id: 'x', find: [{map: true as const, draw: /^line/}, /DTK/]}], elements))
			.toThrow('field x: mixes text and map locators');
		expect(() => locate([{id: 'x', find: [/DTK/, {map: true as const, draw: /^line/}]}])).toThrow('field x: mixes text and map locators');
	});

	it('fails on an element that belongs to no field, naming it, and names all when there are several', () => {
		expect(() => locateMapFields([defs[0], {id: 'first', find: {map: true as const, draw: /60,10$/}}], elements))
			.toThrow('the element "icon \u25A0 at 80,30" of the map belongs to no field');
		expect(() => locateMapFields([defs[0]], elements))
			.toThrow('the elements "icon \u25A0 at 60,10", "icon \u25A0 at 80,30" of the map belong to no field');
	});

	it('fails on an element that a field claims twice, naming it', () => {
		const itself = [{id: 'leg', find: [{map: true as const, draw: /^line/}, {map: true as const, draw: /KSEA$/}]}];
		expect(() => locateMapFields(itself, elements)).toThrow('field leg: the element "line KPDX KSEA" of the map is claimed twice by the field');
	});

	it('rejects duplicate ids, across text and map fields', () => {
		expect(() => locateMapFields([...defs, {id: 'route', find: {map: true as const, draw: /^icon/}}], elements))
			.toThrow('field route: is defined twice');
		expect(() => locate([{id: 'route', find: /DTK/}, {id: 'route', find: {map: true as const, draw: /^line/}}]))
			.toThrow('field route: is defined twice');
		expect(() => locateMapFields([{id: 'route', find: /DTK/}, ...defs], elements)).toThrow('field route: is defined twice');
	});

	it('leaves the map fields to locateMapFields and the text fields to locateFields', () => {
		expect([...locate([{id: 'dtk', find: /DTK/}, ...defs]).keys()]).toEqual(['dtk']);
		expect(locateMapFields([{id: 'dtk', find: /DTK/}, ...defs], elements).ids).toEqual(['route', 'waypoints']);
	});

	it('accepts a screen without a map and without map fields, and a map without elements', () => {
		expect(locateMapFields([{id: 'dtk', find: /DTK/}], null)).toEqual({ids: [], owners: []});
		expect(locateMapFields([{id: 'dtk', find: /DTK/}], [])).toEqual({ids: [], owners: []});
		expect(locateMapFields([], elements.slice(0, 0))).toEqual({ids: [], owners: []});
	});

	it('fails on the first map field of a screen without a map', () => {
		expect(() => locateMapFields([{id: 'dtk', find: /DTK/}, ...defs], null)).toThrow('field route: there is no map');
	});
});

describe('extendToCursor', () => {
	/** A mask of 4 rows of 23 normal cells with the given runs: [row, from, to, look]. */
	function mask(...runs: [number, number, number, CellLook][]): CellLook[][] {
		const m: CellLook[][] = Array.from({length: 4}, () => Array<CellLook>(23).fill('.'));
		for (const [row, from, to, look] of runs) for (let c = from; c < to; c++) m[row][c] = look;
		return m;
	}

	const fields = (...entries: [string, number, number, number][]) =>
		new Map(entries.map(([id, row, from, to]) => [id, [{grid: 'text' as const, row, from, to}]]));

	/** The text of a page of the page area: every row has the divider in cell 6 */
	const FRAMED = Array<string>(4).fill('      |                ');

	it('widens a field to the whole cursor that marks it', () => {
		const mask0 = mask([0, 7, 11, 'c']);
		const f = new Map([['from', [{grid: 'text' as const, row: 0, from: 8, to: 10}]]]);
		extendToCursor(f, {text: FRAMED, mask: mask0, map: null});
		expect(f.get('from')).toEqual([{grid: 'text', row: 0, from: 7, to: 11}]);
	});

	it('widens to each look of a cursor, and leaves a field without cursor alone', () => {
		for (const look of ['U', 'u', 'c'] as const) {
			const f = fields(['wpt', 0, 8, 10], ['dtk', 2, 8, 12]);
			extendToCursor(f, {text: FRAMED, mask: mask([0, 7, 13, look]), map: null});
			expect(f.get('wpt')).toEqual([{grid: 'text', row: 0, from: 7, to: 13}]);
			expect(f.get('dtk')).toEqual([{grid: 'text', row: 2, from: 8, to: 12}]);
		}
	});

	it('does not count reverse video or flashing text as a cursor', () => {
		for (const look of ['I', 'i', 'b'] as const) {
			const f = fields(['ent', 1, 8, 9]);
			extendToCursor(f, {text: FRAMED, mask: mask([1, 7, 12, look]), map: null});
			expect(f.get('ent')).toEqual([{grid: 'text', row: 1, from: 8, to: 9}]);
		}
	});

	it('ends a cursor at the edge of the area it starts in', () => {
		const status = fields(['gs', 1, 2, 4]);
		extendToCursor(status, {text: FRAMED, mask: mask([1, 2, 12, 'U']), map: null});
		expect(status.get('gs')).toEqual([{grid: 'text', row: 1, from: 2, to: 6}]);
		const page = fields(['to', 0, 8, 10]);
		extendToCursor(page, {text: FRAMED, mask: mask([0, 3, 12, 'U']), map: null});
		expect(page.get('to')).toEqual([{grid: 'text', row: 0, from: 7, to: 12}]);
	});

	it('does not let a cursor in the status column mark a field of the page area', () => {
		const f = fields(['gs', 1, 4, 6], ['to', 1, 7, 9]);
		extendToCursor(f, {text: FRAMED, mask: mask([1, 4, 7, 'u']), map: null});
		expect(f.get('gs')).toEqual([{grid: 'text', row: 1, from: 4, to: 6}]);
		expect(f.get('to')).toEqual([{grid: 'text', row: 1, from: 7, to: 9}]);
	});

	it('lets a cursor cross cells 5 to 7 in a row without the divider, as on a full-screen page', () => {
		const text = ['      |                ', 'Baro:29.92"  Alt   -1ft', '      |                ', '      |                '];
		const f = fields(['baro', 1, 5, 7], ['other', 0, 5, 6]);
		extendToCursor(f, {text, mask: mask([1, 5, 10, 'c'], [0, 4, 9, 'U']), map: null});
		expect(f.get('baro')).toEqual([{grid: 'text', row: 1, from: 5, to: 10}]);
		// A row with the divider keeps its zones
		expect(f.get('other')).toEqual([{grid: 'text', row: 0, from: 4, to: 6}]);
	});

	it('merges the parts of one field that lie in the same cursor', () => {
		const f = new Map([['two', [{grid: 'text' as const, row: 3, from: 8, to: 10}, {grid: 'text' as const, row: 3, from: 12, to: 14}, {grid: 'text' as const, row: 0, from: 7, to: 8}]]]);
		extendToCursor(f, {text: FRAMED, mask: mask([3, 7, 16, 'U']), map: null});
		expect(f.get('two')).toEqual([{grid: 'text', row: 3, from: 7, to: 16}, {grid: 'text', row: 0, from: 7, to: 8}]);
	});

	it('refuses a cursor that marks two fields', () => {
		const f = fields(['a', 2, 8, 10], ['b', 2, 14, 16]);
		expect(() => extendToCursor(f, {text: FRAMED, mask: mask([2, 7, 20, 'U']), map: null}))
			.toThrow('the cursor in row 2, columns 7 to 20, marks the fields a and b');
	});

	it('reads the cursor of the shifted grid for the fields of the shifted grid only', () => {
		const f = new Map([
			['shifted', [{grid: 'map' as const, row: 1, from: 8, to: 10}]],
			['plain', [{grid: 'text' as const, row: 2, from: 8, to: 10}]],
		]);
		extendToCursor(f, {text: FRAMED, mask: mask([2, 7, 9, 'u']), map: {mask: mask([1, 7, 12, 'c'])}});
		expect(f.get('shifted')).toEqual([{grid: 'map', row: 1, from: 7, to: 12}]);
		expect(f.get('plain')).toEqual([{grid: 'text', row: 2, from: 7, to: 10}]);
	});

	it('ignores the cursor of the text grid for a field on the shifted grid', () => {
		const f = new Map([['shifted', [{grid: 'map' as const, row: 1, from: 8, to: 10}]]]);
		extendToCursor(f, {text: FRAMED, mask: mask([1, 7, 12, 'U']), map: {mask: mask()}});
		expect(f.get('shifted')).toEqual([{grid: 'map', row: 1, from: 8, to: 10}]);
	});

	it('names the map in the error for a cursor on the shifted grid that marks two fields', () => {
		const f = new Map([
			['a', [{grid: 'map' as const, row: 0, from: 8, to: 9}]],
			['b', [{grid: 'map' as const, row: 0, from: 12, to: 13}]],
		]);
		expect(() => extendToCursor(f, {text: FRAMED, mask: mask(), map: {mask: mask([0, 7, 14, 'U'])}}))
			.toThrow('the cursor in row 0, columns 7 to 14 of the map, marks the fields a and b');
	});
});
