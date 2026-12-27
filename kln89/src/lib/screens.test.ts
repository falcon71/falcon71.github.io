import fs from 'node:fs';
import path from 'node:path';
import {describe, expect, it} from 'vitest';
import type {CellLook, ScreenCapture} from './screenFile';
import {nestedScreen, screenIdOfFile} from '../../../shared/site/lib/screenIds.ts';
import {fixture, fixtureText} from './fixtures/fixtures';
import {checkExplanations, documentedFields, loadCapture, loadCaptureFrom} from './screens';

function capture(fieldIds: string[], mapFieldIds: string[] = []): ScreenCapture {
	const blank = () => Array.from({length: 4}, () => ' '.repeat(23));
	const dots = () => Array.from({length: 4}, () => Array.from({length: 23}, () => '.' as CellLook));
	return {
		title: 'NAV 1 page', text: blank(), mask: dots(), pageBar: 91,
		map: mapFieldIds.length > 0 ? {text: blank(), mask: dots()} : null,
		fields: new Map(fieldIds.map(id => [id, [{grid: 'text', row: 0, from: 8, to: 12}]])),
		mapFields: mapFieldIds,
	};
}

describe('loadCapture', () => {
	it('names the command for a screen that was never generated', () => {
		expect(() => loadCapture('pages/nav/nav-9')).toThrow('no generated screen "pages/nav/nav-9"; run npm run screens -- pages/nav/nav-9');
	});

	it('reads the generated file of a screen of the manual', () => {
		const {capture: c, map} = loadCapture('power-on/self-test');
		// Against the file itself, so that a rewritten screen changes no test
		const file = fs.readFileSync(path.join(import.meta.dirname, '../../screens/power-on/self-test/screen.txt'), 'utf8');
		expect(c.title).toBe(/^title (.*)$/m.exec(file)![1]);
		expect([...c.fields.keys()]).toEqual([...new Set(Array.from(file.matchAll(/^field (\S+) /gm), m => m[1]))]);
		expect(map).toBeUndefined();
	});
});

describe('loadCaptureFrom', () => {
	it('reads a screen without a map', () => {
		const {capture: c, map} = fixture('nav-1');
		expect(c.pageBar).toBe(91);
		expect(c.text[0]).toContain('KPDX');
		expect([...c.fields.keys()]).toContain('from');
		expect(map).toBeUndefined();
	});

	it('reads the map of a screen with one', () => {
		const {capture: c, map} = fixture('nav-4');
		expect(c.map).toBeTruthy();
		expect(c.mapFields).toEqual(['route', 'waypoints', 'labels', 'aircraft']);
		expect(map!.startsWith('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 112 40"')).toBe(true);
	});

	it('names the command for a screen with a map whose map.svg is missing', () => {
		expect(() => loadCaptureFrom(fixtureText('nav-4'), {}, 'nav-4'))
			.toThrow('screen nav-4: map.svg is missing; run npm run screens -- nav-4');
	});
});

describe('checkExplanations', () => {
	it('accepts the explanations of every field', () => {
		const mdx = '<Field id="from" title="From">x</Field>\n<Field id="to" title="To">y</Field>';
		expect(checkExplanations('pages/nav/nav-1', capture(['from', 'to']), mdx)).toBeUndefined();
	});

	it('names the screen and the field that has no explanation', () => {
		const mdx = '<Field id="from" title="From">x</Field>';
		expect(() => checkExplanations('pages/nav/nav-1', capture(['from', 'to']), mdx))
			.toThrow(/pages\/nav\/nav-1.*no explanation: to/);
	});

	it('counts the map fields as fields', () => {
		const mdx = '<Field id="range" title="Range">x</Field><Field id="route" title="Route">x</Field>';
		expect(checkExplanations('pages/nav/nav-4', capture(['range'], ['route']), mdx)).toBeUndefined();
		expect(() => checkExplanations('pages/nav/nav-4', capture(['range'], ['route']), '<Field id="range" title="R">x</Field>'))
			.toThrow(/no explanation: route/);
	});

	it('names the explanation that has no field, and the command to run', () => {
		const mdx = '<Field id="from" title="From">x</Field><Field id="extra" title="E">x</Field>';
		expect(() => checkExplanations('pages/nav/nav-1', capture(['from']), mdx))
			.toThrow(/pages\/nav\/nav-1.*no field: extra.*npm run screens -- pages\/nav\/nav-1/);
	});
});

describe('documentedFields', () => {
	const mdx = '<Field id="range" title="Range">x</Field><Field id="route" title="Route">x</Field>';

	it('holds the text fields and the map fields that have an explanation', () => {
		expect([...documentedFields(capture(['range'], ['route']), mdx)].sort()).toEqual(['range', 'route']);
	});

	it('leaves out a map field without an explanation, and a text field without one', () => {
		expect([...documentedFields(capture(['range', 'gs'], ['route', 'labels']), mdx)].sort()).toEqual(['range', 'route']);
	});

	it('leaves out an explanation that has no field', () => {
		expect([...documentedFields(capture(['range']), mdx)]).toEqual(['range']);
	});
});

describe('the screen folders', () => {
	it('finds no screen inside a screen among the committed screens', () => {
		const keys = Object.keys(import.meta.glob('../../screens/**/screen.ts'));
		expect(keys).toContain('../../screens/power-on/self-test/screen.ts');
		expect(nestedScreen(keys.map(key => screenIdOfFile(key, '../../screens/')))).toBeNull();
	});
});
