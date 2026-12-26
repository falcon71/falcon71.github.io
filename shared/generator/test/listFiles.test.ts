import {mkdtempSync, readdirSync, readFileSync, rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {afterEach, describe, expect, it} from 'vitest';
// @ts-ignore: plain ES module without declarations
import {formatList, formatLists, readGenerated, writeGenerated} from '../developer/listFiles.mjs';

const LISTS = {
	hEvents: [{name: 'KLN90B_ENT_Push', group: 'MENU'}],
	lvars: [{name: 'L:KLN90B_XTK', direction: 'written'}],
	simVarsWritten: [],
	kEvents: [{name: 'K:GPS_OBS_ON'}],
	simVarsRead: [{name: 'AIRSPEED TRUE'}],
	panelKeys: [{path: 'VFROnly', kind: 'boolean'}],
};
const SAMPLE = Buffer.from('<Instrument>\r\n<VFROnly>false</VFROnly>\n</Instrument>');

describe('formatList', () => {
	it('writes one entry on each line', () => {
		expect(formatList([{name: 'a', n: 1}, {name: 'b', n: 2}])).toBe('[\n  {"name":"a","n":1},\n  {"name":"b","n":2}\n]');
		expect(formatList([])).toBe('[]');
	});

	it('writes all lists as one object that is valid JSON', () => {
		const text = formatLists({one: [{a: 1}], two: []});
		expect(text).toBe('{\n  "one": [\n    {"a":1}\n  ],\n  "two": []\n}\n');
		expect(JSON.parse(text)).toEqual({one: [{a: 1}], two: []});
	});
});

describe('writeGenerated and readGenerated', () => {
	const dirs: string[] = [];
	afterEach(() => dirs.splice(0).forEach(d => rmSync(d, {recursive: true, force: true})));

	it('writes one file for each list and the sample, and reads the lists back', () => {
		const dir = mkdtempSync(join(tmpdir(), 'developer-lists-'));
		dirs.push(dir);
		writeGenerated(LISTS, SAMPLE, dir);
		expect(readFileSync(join(dir, 'h-events.json'), 'utf8')).toBe('[\n  {"name":"KLN90B_ENT_Push","group":"MENU"}\n]\n');
		expect(readdirSync(dir).sort()).toEqual(['h-events.json', 'k-events.json', 'lvars.json', 'panel-keys.json', 'panel.xml', 'simvars-read.json', 'simvars-written.json']);
		expect(readFileSync(join(dir, 'simvars-written.json'), 'utf8')).toBe('[]\n');
		expect(readFileSync(join(dir, 'panel.xml')).equals(SAMPLE)).toBe(true);
		expect(readGenerated(dir)).toEqual(LISTS);
	});

	it('tells to run the generator when a file is missing', () => {
		const dir = mkdtempSync(join(tmpdir(), 'developer-lists-'));
		dirs.push(dir);
		expect(() => readGenerated(dir)).toThrow(/Run: npm run developer-lists/);
	});
});
