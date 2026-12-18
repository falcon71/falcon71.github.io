import {describe, expect, it} from 'vitest';
import type {CellLook, FieldPart, ScreenCapture} from './screenFile';
import {mapToSvg} from '../../../shared/generator/mapSvg.ts';
import {excerptWindow, fieldsOnRows, hasFlash, onlyFieldDocs, parseRows, screenHtml} from './screenHtml';
import {loadCapture} from './screens';

const ROWS = 4;
const COLUMNS = 23;

const blankRows = (rows: Record<number, string> = {}) => Array.from({length: ROWS}, (_, row) => (rows[row] ?? '').padEnd(COLUMNS));
const dots = () => Array.from({length: ROWS}, () => Array.from({length: COLUMNS}, () => '.' as CellLook));

/** A capture of blanks without page bar and map; the tests write into it. */
function capture(over: Partial<ScreenCapture> = {}, rows: Record<number, string> = {}): ScreenCapture {
	return {
		title: 'Test page', text: blankRows(rows), mask: dots(), pageBar: null, map: null,
		fields: new Map<string, FieldPart[]>(), mapFields: [], ...over,
	};
}

const text = (row: number, from: number, to: number): FieldPart => ({grid: 'text', row, from, to});

/** The `<span class="kln-row">` elements of the layer with the class, in order */
function rowsOf(html: string, layer: string): string[] {
	const div = html.match(new RegExp(`<div class="${layer}">(.*?)</div>`))![1];
	return [...div.matchAll(/<span class="kln-row">((?:<span[^>]*>[^<]*<\/span>|[^<])*)<\/span>/g)].map(m => m[1]);
}

const nav1 = loadCapture('hello/nav-1').capture;
const nav4 = loadCapture('hello/nav-4');
const withMap = nav4.capture;

describe('screenHtml', () => {
	it('draws the four text rows in one layer, a field as a focusable span', () => {
		const c = capture({fields: new Map([['from', [text(0, 8, 12)]]])}, {0: '55.7nm| KPDX'});
		const rows = rowsOf(screenHtml(c, new Set(['from'])), 'kln-text');
		expect(rows).toEqual([
			'55.7nm| <span class="kln-field" tabindex="0" data-field="from">KPDX</span>' + ' '.repeat(11),
			' '.repeat(23), ' '.repeat(23), ' '.repeat(23),
		]);
	});

	it('draws a cell in the font of its look and marks a flashing one', () => {
		const c = capture({}, {0: 'ABCDEFG'});
		c.mask[0] = Array.from('.IUucib'.padEnd(COLUMNS, '.')) as CellLook[];
		expect(rowsOf(screenHtml(c, new Set()), 'kln-text')[0]).toBe(
			'A<span class="kln89-reverse">B</span><span class="kln89-underline">C</span>' +
			'<span class="kln89-underline-only">D</span><span class="kln89-underline kln-flash">E</span>' +
			'<span class="kln89-reverse kln-flash">F</span><span class="kln-flash">G</span>' + ' '.repeat(16));
	});

	it('gives a field the classes of its look, and splits it where the look changes', () => {
		const c = capture({fields: new Map([['to', [text(0, 0, 4)]]])}, {0: 'KSEA'});
		c.mask[0][0] = 'c';
		c.mask[0][1] = 'c';
		c.mask[0][2] = 'U';
		c.mask[0][3] = 'U';
		expect(rowsOf(screenHtml(c, new Set(['to'])), 'kln-text')[0]).toBe(
			'<span class="kln89-underline kln-flash kln-field" tabindex="0" data-field="to">KS</span>' +
			'<span class="kln89-underline kln-field" tabindex="0" data-field="to">EA</span>' + ' '.repeat(19));
	});

	it('leaves a field without explanation as plain text, merged with its neighbors', () => {
		const c = capture({fields: new Map([['gs', [text(1, 1, 6)]]])}, {1: ' 123kt|'});
		const html = screenHtml(c, new Set());
		expect(rowsOf(html, 'kln-text')[1]).toBe(' 123kt|' + ' '.repeat(16));
		expect(html.includes('data-field')).toBe(false);
	});

	it('escapes the text', () => {
		const c = capture({fields: new Map([['a', [text(0, 0, 3)]]])}, {0: 'A>&'});
		expect(screenHtml(c, new Set(['a']))).toContain('<span class="kln-field" tabindex="0" data-field="a">A&gt;&amp;</span>');
	});

	it('places the page bar at its dot column', () => expect(screenHtml(nav1, new Set())).toContain('style="--bar: 91"'));

	it('draws the page bar as its glyph after the text, hidden from assistive technology', () => {
		const html = screenHtml(capture({pageBar: 16}), new Set());
		expect(html.endsWith('</div><span class="kln-page-bar" style="--bar: 16" aria-hidden="true">\uE000</span>')).toBe(true);
	});

	it('draws no page bar on a page without one', () => {
		expect(screenHtml(withMap, new Set(), nav4.map).includes('kln-page-bar')).toBe(false);
		expect(screenHtml(capture(), new Set()).includes('kln-page-bar')).toBe(false);
	});

	it('draws no map and no shifted grid without a map', () => {
		const html = screenHtml(nav1, new Set());
		expect(/kln-map|kln-text-shifted|<svg/.test(html)).toBe(false);
	});
});

describe('a screen with a map', () => {
	const SVG = [
		'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 112 40" width="112" height="40" fill="currentColor">',
		'<g data-field="route" data-draw="plain KPDX KSEA" data-box="55 6 3 2">',
		'<circle cx="57.5" cy="6.5" r="0.4"/>',
		'</g>',
		'<g data-field="aircraft" data-draw="icon ◆ at 56,20" data-box="54 19 5 3">',
		'<circle cx="56.5" cy="20.5" r="0.4"/>',
		'</g>',
		'</svg>',
	].join('\n') + '\n';
	const mapScreen = (over: Partial<ScreenCapture> = {}) => capture({
		map: {text: blankRows({3: '       80'}), mask: dots()},
		fields: new Map([['dis', [text(0, 0, 6)]], ['range', [{grid: 'map', row: 3, from: 7, to: 9}]]]),
		mapFields: ['route', 'aircraft'], ...over,
	}, {0: '55.6nm|'});
	const html = (documented: string[], svg = SVG, c = mapScreen()) => screenHtml(c, new Set(documented), svg);
	/** The `<g>` of a field, from its tag to its end */
	const groupOf = (out: string, field: string) => out.match(new RegExp(`<g [^>]*data-field="${field}"[^>]*>.*?</g>`, 's'))![0];

	it('draws the map first, then the text rows, then the shifted grid, so that the text is drawn over the map', () => {
		const out = html([]);
		expect(out.startsWith('<div class="kln-map" aria-hidden="true"><svg preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" ')).toBe(true);
		const map = out.indexOf('</svg></div>');
		const textLayer = out.indexOf('<div class="kln-text">');
		const shifted = out.indexOf('<div class="kln-text kln-text-shifted">');
		expect([map > 0, textLayer > map, shifted > textLayer]).toEqual([true, true, true]);
	});

	it('stretches the map over its place on the display', () => {
		expect(html([])).toContain('<svg preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 112 40"');
	});

	it('draws a field of the shifted grid in the shifted layer and not in the text rows', () => {
		const out = html(['dis', 'range']);
		expect(rowsOf(out, 'kln-text kln-text-shifted')[3])
			.toBe(' '.repeat(7) + '<span class="kln-field" tabindex="0" data-field="range">80</span>' + ' '.repeat(14));
		expect(rowsOf(out, 'kln-text')[3]).toBe(' '.repeat(23));
		expect(rowsOf(out, 'kln-text')[0]).toBe('<span class="kln-field" tabindex="0" data-field="dis">55.6nm</span>|' + ' '.repeat(16));
	});

	it('makes a documented map element a field with a hit area of its box', () => {
		expect(groupOf(html(['route']), 'route')).toBe(
			'<g class="kln-field" tabindex="0" role="img" data-field="route" data-draw="plain KPDX KSEA" data-box="55 6 3 2">' +
			'<rect x="55" y="6" width="3" height="2" fill="transparent"/>\n<circle cx="57.5" cy="6.5" r="0.4"/>\n</g>');
	});

	it('leaves an element without explanation as it was drawn', () => {
		expect(groupOf(html(['route']), 'aircraft')).toBe(
			'<g data-field="aircraft" data-draw="icon ◆ at 56,20" data-box="54 19 5 3">\n<circle cx="56.5" cy="20.5" r="0.4"/>\n</g>');
	});

	it('does not hide a map with fields from assistive technology, and hides one without', () => {
		expect(html(['route'])).toContain('<div class="kln-map" role="group" aria-label="Map">');
		expect(html(['route']).includes('aria-hidden="true"><svg')).toBe(false);
		expect(html(['dis'])).toContain('<div class="kln-map" aria-hidden="true">');
	});

	it('makes every element of a field that has several a field', () => {
		const svg = mapToSvg(112, 40, [
			{field: 'waypoints', draw: 'icon ■ at 55,34', pixels: [[55, 34]]},
			{field: 'route', draw: 'plain', pixels: [[50, 20]]},
			{field: 'waypoints', draw: 'icon ■ at 57,6', pixels: [[57, 6], [58, 7]]},
		], 'round');
		const out = screenHtml(mapScreen({mapFields: ['waypoints', 'route']}), new Set(['waypoints']), svg);
		expect(out.match(/<g class="kln-field" tabindex="0" role="img" data-field="waypoints"/g)).toHaveLength(2);
		expect(out).toContain('data-box="57 6 2 2"><rect x="57" y="6" width="2" height="2" fill="transparent"/>');
	});

	it('makes the elements of the committed map of NAV 4 fields', () => {
		const documented = new Set(withMap.mapFields);
		const out = screenHtml(withMap, documented, nav4.map);
		for (const id of withMap.mapFields) expect(out).toMatch(new RegExp(`<g class="kln-field" tabindex="0" role="img" data-field="${id}"`));
		expect(out.match(/<g data-field/g)).toBeNull();
	});

	it('names the element when a group is not in the form the generator writes', () => {
		const svg = '<svg><g data-box="1 2 3 4" data-field="route"><circle cx="1.5" cy="2.5" r="0.4"/></g></svg>';
		expect(() => html(['route'], svg))
			.toThrow("the map has an element the site cannot read, the generator's format changed: <g data-box=\"1 2 3 4\" data-field=\"route\">");
	});

	it('rejects an unreadable group of a field that is not documented as well', () => {
		expect(() => html([], '<svg><g data-field="route" data-box="1.5 2 3 4"></g></svg>')).toThrow(/cannot read/);
	});

	it('names the field when a documented map field has no element in the map', () => {
		const svg = mapToSvg(112, 40, [{field: 'route', draw: 'plain', pixels: [[50, 20]]}], 'round');
		expect(() => html(['route', 'aircraft'], svg)).toThrow('the map has no element of the map field aircraft');
	});

	it('does not ask for the element of an undocumented map field', () => {
		const svg = mapToSvg(112, 40, [{field: 'route', draw: 'plain', pixels: [[50, 20]]}], 'round');
		expect(html(['route'], svg)).toContain('data-field="route"');
	});

	it('refuses a screen with a map but without its SVG', () => {
		expect(() => screenHtml(mapScreen(), new Set())).toThrow('the screen has a map, but no SVG of it was given');
	});
});

describe('an excerpt of some rows', () => {
	describe('parseRows', () => {
		it('reads one row and a range, numbered from 1, as rows from 0', () => {
			expect(parseRows('1', nav1, 'hello/nav-1')).toEqual({first: 0, last: 0});
			expect(parseRows('2-4', nav1, 'hello/nav-1')).toEqual({first: 1, last: 3});
			expect(parseRows('3-3', nav1, 'hello/nav-1')).toEqual({first: 2, last: 2});
		});

		it('refuses rows on a screen with a map', () => {
			expect(() => parseRows('1-2', withMap, 'hello/nav-4')).toThrow('screen hello/nav-4: rows="1-2" cannot be used on a screen with a map');
		});

		it.each(['0', '5', '2-1', '1-5', 'x'])('refuses rows="%s"', value => {
			expect(() => parseRows(value, nav1, 'hello/nav-1')).toThrow(`screen hello/nav-1: rows="${value}"`);
		});

		it('says what is wrong', () => {
			for (const value of ['', '01', '1-', '-2', '1,2', '1 - 2', ' 1', '1-2-3', '1.5']) {
				expect(() => parseRows(value, nav1, 'hello/nav-1'), value)
					.toThrow(`screen hello/nav-1: rows="${value}" takes one text row, e.g. "1", or consecutive rows`);
			}
			expect(() => parseRows('2-1', nav1, 'hello/nav-1')).toThrow('a range runs from the upper row to the lower, e.g. "1-2"');
			expect(() => parseRows('5', nav1, 'hello/nav-1')).toThrow('the screen has the text rows 1 to 4');
			expect(() => parseRows('0', nav1, 'hello/nav-1')).toThrow('takes one text row');
		});
	});

	describe('fieldsOnRows', () => {
		const c = capture({
			fields: new Map([
				['dis', [text(0, 0, 6)]],
				['from', [text(0, 8, 12)]],
				['gs', [text(1, 1, 6)]],
				['both', [text(2, 7, 10), text(3, 7, 10)]],
			]),
		});
		const all = new Set(['dis', 'from', 'gs', 'both']);

		it('keeps the documented fields with a part on the rows', () => {
			expect(fieldsOnRows(c, all, {first: 0, last: 0})).toEqual(new Set(['dis', 'from']));
			expect(fieldsOnRows(c, all, {first: 0, last: 1})).toEqual(new Set(['dis', 'from', 'gs']));
		});

		it('keeps a field with a part on the rows and another outside them', () => {
			expect(fieldsOnRows(c, all, {first: 3, last: 3})).toEqual(new Set(['both']));
		});

		it('leaves out a field on the rows without explanation', () => {
			expect(fieldsOnRows(c, new Set(['from']), {first: 0, last: 1})).toEqual(new Set(['from']));
		});
	});

	describe('screenHtml', () => {
		const c = capture({
			pageBar: 91,
			fields: new Map([['dis', [text(0, 0, 6)]], ['gs', [text(1, 1, 6)]]]),
		}, {0: '55.7nm|', 1: ' 123kt|'});
		c.mask[0][2] = 'b';
		c.mask[1][3] = 'b';

		it('draws the rows and blanks the others, without field or look', () => {
			const rows = rowsOf(screenHtml(c, new Set(['dis', 'gs']), undefined, {first: 1, last: 1}), 'kln-text');
			expect(rows).toEqual([
				' '.repeat(23),
				' <span class="kln-field" tabindex="0" data-field="gs">12</span><span class="kln-flash kln-field" tabindex="0" data-field="gs">3</span>' +
				'<span class="kln-field" tabindex="0" data-field="gs">kt</span>|' + ' '.repeat(16),
				' '.repeat(23), ' '.repeat(23),
			]);
		});

		it('draws no page bar', () => {
			expect(screenHtml(c, new Set(), undefined, {first: 0, last: 3}).includes('kln-page-bar')).toBe(false);
		});
	});

	describe('excerptWindow', () => {
		it('shows the text rows, 54 units each', () => {
			expect(excerptWindow({first: 0, last: 0})).toEqual({top: 0, height: 54});
			expect(excerptWindow({first: 2, last: 3})).toEqual({top: 108, height: 108});
		});
	});

	describe('hasFlash', () => {
		const c = capture({}, {0: 'A', 2: 'B'});
		c.mask[2][0] = 'i';

		it('finds a flashing cell of any look', () => {
			for (const look of ['b', 'i', 'c'] as const) {
				const d = capture();
				d.mask[3][22] = look;
				expect(hasFlash(d), look).toBe(true);
			}
			for (const look of ['.', 'I', 'U', 'u'] as const) {
				const d = capture();
				d.mask[3][22] = look;
				expect(hasFlash(d), look).toBe(false);
			}
		});

		it('finds one on the shifted grid', () => {
			const d = capture({map: {text: blankRows(), mask: dots()}});
			d.map!.mask[1][9] = 'c';
			expect(hasFlash(d)).toBe(true);
		});

		it('looks only at the rows of an excerpt', () => {
			expect(hasFlash(c, {first: 2, last: 3})).toBe(true);
			expect(hasFlash(c, {first: 0, last: 1})).toBe(false);
		});
	});

	describe('onlyFieldDocs', () => {
		const doc = (id: string, body: string) =>
			`<div class="kln-field-doc" data-field="${id}" data-title="T ${id}"><dt>T ${id}</dt><dd>${body}</dd></div>`;
		const dis = doc('dis', '<p>The <abbr class="kln-term">dis</abbr>.</p>');
		const gs = doc('gs', '<div><p>nested</p></div>');
		const from = doc('from', 'x');
		const html = `\n${dis}\n${gs}\n${from}\n`;

		it('keeps the explanations of the shown fields with everything inside them', () => {
			expect(onlyFieldDocs(html, new Set(['gs']), 'hello/nav-1')).toBe(`\n${gs}\n`);
			expect(onlyFieldDocs(html, new Set(['dis', 'from']), 'hello/nav-1')).toBe(`\n${dis}\n${from}\n`);
		});

		it('keeps everything when all are shown, and only the text before the first when none is', () => {
			expect(onlyFieldDocs(html, new Set(['dis', 'gs', 'from']), 'hello/nav-1')).toBe(html);
			expect(onlyFieldDocs(html, new Set(), 'hello/nav-1')).toBe('\n');
		});

		it('reads an explanation with the attributes the dev server adds', () => {
			const dev = '<div class="kln-field-doc" data-field="gs" data-title="Gs" data-astro-source-file="Field.astro"><dt>Gs</dt></div>';
			expect(onlyFieldDocs(dis + dev, new Set(['gs']), 'hello/nav-1')).toBe(dev);
		});

		it('names the screen and the field when a shown field has no explanation in the HTML', () => {
			expect(() => onlyFieldDocs(html, new Set(['gs', 'ete']), 'hello/nav-1'))
				.toThrow('screen hello/nav-1: the rendered explanations have none of the field ete');
		});
	});

	it('draws only the fields on the rows as fields, against the committed screen hello/nav-1', () => {
		const documented = new Set(nav1.fields.keys());
		const rows = parseRows('1', nav1, 'hello/nav-1');
		const shown = fieldsOnRows(nav1, documented, rows);
		expect(shown).toEqual(new Set(['dis', 'from', 'arrow', 'to']));
		const html = screenHtml(nav1, shown, undefined, rows);
		expect([...html.matchAll(/data-field="([^"]+)"/g)].map(m => m[1])).toEqual(['dis', 'from', 'arrow', 'to']);
		expect(html).toContain('KPDX');
		expect(html.includes('DTK')).toBe(false);
	});
});
