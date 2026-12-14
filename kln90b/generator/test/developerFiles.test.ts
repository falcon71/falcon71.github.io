import {execFileSync} from 'node:child_process';
import {mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {afterEach, describe, expect, it} from 'vitest';
// @ts-ignore: plain ES module without declarations
import {formatList, formatLists, readGenerated, writeGenerated} from '../lib/developerFiles.mjs';
// @ts-ignore: plain ES module without declarations
import {gitSource, isUnitSource, memorySource} from '../lib/source.mjs';
// @ts-ignore: plain ES module without declarations
import {buildLists} from '../lib/developerLists.mjs';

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

describe('isUnitSource', () => {
	it('takes the TypeScript of kln90b/ and leaves out tests, declarations and dependencies', () => {
		expect(isUnitSource('kln90b/Sensors.ts')).toBe(true);
		expect(isUnitSource('kln90b/KLN90B.tsx')).toBe(true);
		expect(isUnitSource('kln90b/pages/Page.test.ts')).toBe(false);
		expect(isUnitSource('kln90b/types.d.ts')).toBe(false);
		expect(isUnitSource('kln90b/test/helper.ts')).toBe(false);
		expect(isUnitSource('kln90b/node_modules/x/index.ts')).toBe(false);
		expect(isUnitSource('test/harness/x.ts')).toBe(false);
		expect(isUnitSource('kln90b/readme.md')).toBe(false);
	});
});

const FILES = {
	'kln90b/HEvents.ts': '//MENU\nexport const EVT_ENT = "KLN90B_ENT_Push";\n//Internal\nexport const EVT_KEY = "KLN90B_Internal_Key:";\n',
	'kln90b/LVars.ts': 'export const LVAR_XTK = "L:KLN90B_XTK";\n',
	'kln90b/settings/KLN90BPlaneSettings.ts': `
		const DEFAULT_HEADING_SIMVAR = 'X';
		export class KLN90BPlaneSettingsParser {
			parsePlaneSettings() { const instrumentsTag = 1; return {t: this.getBoolean(instrumentsTag, "TakeHomeMode", false), a: this.getBoolean(instrumentsTag, "VFROnly", false)}; }
		}`,
	'cfg/panel.xml': '<PlaneHTMLConfig>\r\n<Instrument>\r\n<Name>KLN90B</Name>\r\n<VFROnly>false</VFROnly>\r\n</Instrument>\r\n</PlaneHTMLConfig>',
	'kln90b/Interconnect.ts': 'export class Interconnect { public readonly arinc429Tx = 1; }',
	'kln90b/Sensors.ts': 'class S { m() { this.interconnect.arinc429Tx.write(LVAR_XTK, SimVarValueType.NM, 0); } }',
	'kln90b/Sensors.test.ts': 'foo.write("not a site", 1);',
};

describe('buildLists', () => {
	const {lists, panelXml} = buildLists(memorySource(FILES));

	it('builds every list from the source files, leaving out internal events and tests', () => {
		expect(lists).toEqual({
			hEvents: [{name: 'KLN90B_ENT_Push', group: 'MENU'}],
			lvars: [{name: 'L:KLN90B_XTK', direction: 'written', valueTypes: ['NM'], writeVia: [{port: 'arinc429Tx', gated: false}], readVia: [], deprecated: false}],
			simVarsWritten: [],
			kEvents: [],
			simVarsRead: [],
			panelKeys: [{path: 'VFROnly', kind: 'boolean', values: ['true', 'false'], default: 'false', inSample: true}],
		});
	});

	it('hands out the sample configuration byte for byte', () => {
		expect(panelXml.toString('utf8')).toBe(FILES['cfg/panel.xml']);
		expect(panelXml.includes(Buffer.from('\r\n'))).toBe(true);
	});

	it('names the missing file', () => {
		const {['kln90b/LVars.ts']: _gone, ...rest} = FILES;
		expect(() => buildLists(memorySource(rest))).toThrow(/kln90b\/LVars.ts does not exist in memory/);
	});

	it('reads a release without an Interconnect: direct SimVar calls, direction known, no ports and no gating claimed', () => {
		const {['kln90b/Interconnect.ts']: _gone, ...rest} = FILES;
		const old = {...rest, 'kln90b/Sensors.ts': 'SimVar.SetSimVarValue(LVAR_XTK, SimVarValueType.NM, 0);'};
		const lvar: any = buildLists(memorySource(old)).lists.lvars[0];
		expect([lvar.direction, lvar.writeVia, lvar.readVia]).toEqual(['written', [], []]);
	});
});

describe('writeGenerated and readGenerated', () => {
	const dirs: string[] = [];
	afterEach(() => dirs.splice(0).forEach(d => rmSync(d, {recursive: true, force: true})));

	it('writes one file for each list and the sample, and reads the lists back', () => {
		const dir = mkdtempSync(join(tmpdir(), 'developer-lists-'));
		dirs.push(dir);
		const {lists, panelXml} = buildLists(memorySource(FILES));
		writeGenerated(lists, panelXml, dir);
		expect(readFileSync(join(dir, 'h-events.json'), 'utf8')).toBe('[\n  {"name":"KLN90B_ENT_Push","group":"MENU"}\n]\n');
		expect(readFileSync(join(dir, 'simvars-written.json'), 'utf8')).toBe('[]\n');
		expect(readFileSync(join(dir, 'panel.xml')).equals(panelXml)).toBe(true);
		expect(readGenerated(dir)).toEqual(lists);
	});

	it('tells to run the generator when a file is missing', () => {
		const dir = mkdtempSync(join(tmpdir(), 'developer-lists-'));
		dirs.push(dir);
		expect(() => readGenerated(dir)).toThrow(/Run: npm run developer-lists/);
	});
});

describe('gitSource', () => {
	const dirs: string[] = [];
	afterEach(() => dirs.splice(0).forEach(d => rmSync(d, {recursive: true, force: true})));

	// A throwaway repository in the temp folder, with two tags that differ, never this repository
	const repo = () => {
		const dir = mkdtempSync(join(tmpdir(), 'developer-lists-git-'));
		dirs.push(dir);
		const git = (...args: string[]) => execFileSync('git', ['-C', dir, '-c', 'user.name=t', '-c', 'user.email=t@example.com', '-c', 'commit.gpgsign=false', '-c', 'core.autocrlf=false', ...args]);
		git('init', '-q');
		const put = (files: Record<string, string>) => {
			for (const [path, text] of Object.entries(files)) {
				mkdirSync(join(dir, path, '..'), {recursive: true});
				writeFileSync(join(dir, path), text);
			}
		};
		return {dir, git, put};
	};

	const FILES_AT_V1 = {
		...FILES,
		'kln90b/Sensors.ts': 'class S { m() { this.interconnect.arinc429Tx.write(LVAR_XTK, SimVarValueType.NM, 0); } }\n// padding to move the offsets of the batch output\n',
	};

	it('reads the files of a tag as they were then, without touching the working tree', () => {
		const {dir, git, put} = repo();
		put(FILES_AT_V1);
		git('add', '.');
		git('commit', '-q', '-m', 'one');
		git('tag', 'v1');
		put({'kln90b/Sensors.ts': 'class S {}\n', 'kln90b/Extra.ts': 'export const x = 1;\n'});
		git('add', '.');
		git('commit', '-q', '-m', 'two');

		const source = gitSource(dir, 'v1');
		expect(source.paths()).toEqual(['kln90b/HEvents.ts', 'kln90b/Interconnect.ts', 'kln90b/LVars.ts', 'kln90b/Sensors.ts', 'kln90b/settings/KLN90BPlaneSettings.ts']);
		for (const [path, text] of Object.entries(FILES_AT_V1)) {
			if (isUnitSource(path) || path === 'cfg/panel.xml') expect(source.bytes(path)?.toString('utf8')).toBe(text);
		}
		expect(source.bytes('cfg/panel.xml')?.includes(Buffer.from('\r\n'))).toBe(true);
		expect(source.bytes('kln90b/Extra.ts')).toBeNull();
		expect(source.bytes('kln90b/Sensors.test.ts')).toBeNull();
		expect(source.description).toMatch(/^v1 \([0-9a-f]{8}\)/);
	});

	it('builds the same lists from a tag as from the same files in memory', () => {
		const {dir, git, put} = repo();
		put(FILES_AT_V1);
		git('add', '.');
		git('commit', '-q', '-m', 'one');
		git('tag', 'v1');
		expect(buildLists(gitSource(dir, 'v1')).lists).toEqual(buildLists(memorySource(FILES_AT_V1)).lists);
		expect(buildLists(gitSource(dir, 'v1'), {ports: false}).lists.lvars[0]).toEqual(
			{name: 'L:KLN90B_XTK', direction: 'written', valueTypes: ['NM'], writeVia: [], readVia: [], deprecated: false});
	});

	it('refuses a tag that does not exist and a name that is no tag name', () => {
		const {dir, git, put} = repo();
		put({'a.txt': 'a'});
		git('add', '.');
		git('commit', '-q', '-m', 'one');
		expect(() => gitSource(dir, 'nope')).toThrow(/no tag "nope"/);
		expect(() => gitSource(dir, '--output=x')).toThrow(/is no tag name/);
	});
});
