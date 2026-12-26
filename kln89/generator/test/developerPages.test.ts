import {mkdirSync, mkdtempSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {afterEach, describe, expect, it} from 'vitest';
// @ts-ignore: plain ES module without declarations
import {checkDeveloperPages} from '../lib/developerPages.mjs';
// @ts-ignore: plain ES module without declarations
import {OTHER_PREFIXES, PREFIX} from '../lib/unitNames.mjs';

/** The prefixes of the fixtures, whatever the unit's are. */
const PREFIXES = {prefix: 'KLN90B_', otherPrefixes: ['KLN89_', 'KLN89B_']};
const key = (path: string) => ({path, kind: 'boolean', values: ['true', 'false'], default: 'false', inSample: true});
const lvar = (name: string) => ({name, direction: 'written', valueTypes: ['Bool'], deprecated: false});
const LISTS = {
	hEvents: [{name: 'KLN90B_ENT_Push', group: 'MENU'}, {name: 'KLN90B_Only89_Push', group: 'MENU'}],
	lvars: [lvar('L:KLN90B_Power'), lvar('L:KLN90B_Only89')],
	panelKeys: [key('Input.Shared'), key('Input.OnlyKln89'), key('Input.Airdata.BaroSource')],
};
const OTHER = {
	hEvents: [{name: 'KLN90B_ENT_Push', group: 'MENU'}, {name: 'KLN90B_CRSR_Left', group: 'MENU'}],
	lvars: [lvar('L:KLN90B_Power'), lvar('L:KLN90B_XTK')],
	panelKeys: [key('Input.Shared'), key('Output.OnlyKln90b'), key('OnlyTopLevel'), key('Output.BaroSource')],
};
const ONLY_KLN90B = '`L:KLN90B_XTK`\n`H:KLN90B_CRSR_Left`\n`Output.OnlyKln90b`\n';

const dirs: string[] = [];
afterEach(() => dirs.splice(0).forEach(d => rmSync(d, {recursive: true, force: true})));

/** Checks a section with the given pages (paths below the folder of the section). */
function check(pages: Record<string, string>, rest = {}) {
	const site = mkdtempSync(join(tmpdir(), 'developer-pages-'));
	dirs.push(site);
	const pagesDir = join(site, 'dev');
	for (const [path, text] of Object.entries(pages)) {
		mkdirSync(join(pagesDir, path, '..'), {recursive: true});
		writeFileSync(join(pagesDir, path), text);
	}
	return checkDeveloperPages({
		pagesDir, site, lists: LISTS, otherLists: OTHER, allowlist: [], annotations: {}, ...PREFIXES, ...rest,
	});
}

describe('checkDeveloperPages', () => {
	it('passes the names of the KLN 89 on every page, and counts the pages', () => {
		const text = '`L:KLN90B_Power` `L:KLN90B_Only89` `H:KLN90B_ENT_Push` `H:KLN90B_Only89_Push` `Input.OnlyKln89`';
		expect(check({'index.mdx': text, 'rmi.mdx': text, 'differences.mdx': text})).toMatchObject({pages: 3, errors: []});
	});

	it('takes a name only the KLN 90B has on the page that compares the units', () => {
		expect(check({'differences.mdx': ONLY_KLN90B}).errors).toEqual([]);
	});

	it('refuses it on every other page, one of the same name in a folder included', () => {
		const wrong = (file: string) => [
			expect.stringContaining(`${file}:1: "L:KLN90B_XTK" is no name of the pinned code`),
			expect.stringContaining(`${file}:2: "H:KLN90B_CRSR_Left" is no name of the pinned code`),
			expect.stringContaining(`${file}:3: "Output.OnlyKln90b" is no panel.xml key`),
		];
		expect(check({'rmi.mdx': ONLY_KLN90B}).errors).toEqual(wrong('dev/rmi.mdx'));
		expect(check({'more/differences.mdx': ONLY_KLN90B}).errors).toEqual(wrong('dev/more/differences.mdx'));
	});

	it('refuses a word in code formatting that is a key, or the last element of one, only the KLN 90B has', () => {
		const text = 'Set `OnlyTopLevel` to `true`,\nor `OnlyTopLevel = true`,\nor `OnlyKln90b`.\n';
		const wrong = (line: number, word: string) => expect.stringContaining(`dev/rmi.mdx:${line}: "${word}" is a panel.xml key this unit does not have`);
		expect(check({'rmi.mdx': text}).errors).toEqual([wrong(1, 'OnlyTopLevel'), wrong(2, 'OnlyTopLevel'), wrong(3, 'OnlyKln90b')]);
		expect(check({'rmi.mdx': '`Output.OnlyKln90b`'}).errors).toEqual([expect.stringContaining('"Output.OnlyKln90b" is no panel.xml key')]); // once, as a path
		expect(check({'differences.mdx': text}).errors).toEqual([]);
		expect(check({'rmi.mdx': text}, {allowlist: [{name: 'OnlyTopLevel', reason: 'x'}, {name: 'OnlyKln90b', reason: 'x'}]}).errors).toEqual([]);
	});

	it('passes such a word that is an element of a key of the KLN 89 too, in plain prose, or as a part of another name', () => {
		expect(check({'rmi.mdx': '`BaroSource` `OnlyKln89` `Shared`\nOnlyTopLevel\n`MyOnlyTopLevel` `OnlyTopLevel.x` `OnlyTopLevel_2`\n'}).errors).toEqual([]);
	});

	it('refuses such a word anywhere in the annotations, once for each', () => {
		const annotations = {simVars: {'GPS ETA': {meaning: 'With OnlyTopLevel.', notes: 'BaroSource'}}};
		expect(check({'index.mdx': ''}, {annotations}).errors).toEqual([expect.stringContaining('annotations.json simVars.GPS ETA.meaning: "OnlyTopLevel" is a panel.xml key this unit does not have')]);
	});

	it('stops when the names of the KLN 89 do not start with its prefix, and takes those of the KLN 90B as they are', () => {
		const renamed = {...LISTS, hEvents: [{name: 'KLN89_ENT_Push', group: 'MENU'}], lvars: [lvar('L:KLN89_Power')]};
		expect(() => check({'index.mdx': ''}, {lists: renamed})).toThrow('The generated name "KLN89_ENT_Push" does not start with the prefix "KLN90B_"; change PREFIX in lib/unitNames.mjs');
		expect(() => check({'index.mdx': ''}, {lists: {...renamed, hEvents: []}})).toThrow('The generated name "L:KLN89_Power" does not start');
		expect(check({'index.mdx': '`L:KLN89_Power`'}, {lists: renamed, prefix: 'KLN89_', otherPrefixes: ['KLN90B_']}).errors).toEqual([]);
	});

	it('refuses a name neither unit has on the page that compares them', () => {
		expect(check({'differences.mdx': '`L:KLN90B_Bogus` `L:KLN89_Power`'}).errors).toEqual([
			expect.stringContaining('dev/differences.mdx:1: "L:KLN90B_Bogus"'),
			expect.stringContaining('dev/differences.mdx:1: "L:KLN89_Power"'),
		]);
	});

	it('refuses a name with a prefix the unit does not have, unless the allow list has it', () => {
		const text = '`L:KLN89_Power`\n`KLN89_MSG_Push`\n`H:KLN89B_ENT_Push`\n';
		expect(check({'rmi.mdx': text}).errors).toEqual([
			expect.stringContaining('dev/rmi.mdx:1: "L:KLN89_Power" is no name'),
			expect.stringContaining('dev/rmi.mdx:2: "KLN89_MSG_Push" is no H event'),
			expect.stringContaining('dev/rmi.mdx:3: "H:KLN89B_ENT_Push" is no name'),
		]);
		expect(check({'rmi.mdx': '`L:KLN89_Installed`'}, {allowlist: [{name: 'L:KLN89_Installed', reason: 'written by a snippet'}]}).errors).toEqual([]);
	});

	it('holds the annotations to the names of the KLN 89 alone', () => {
		const annotations = {simVars: {'GPS ETA': {meaning: 'As L:KLN90B_Power.', notes: 'Not L:KLN90B_XTK.'}}};
		expect(check({'index.mdx': ''}, {annotations}).errors).toEqual([expect.stringContaining('annotations.json simVars.GPS ETA.notes: "L:KLN90B_XTK"')]);
	});

	it('holds the hand-written sections to the lists of the KLN 89', () => {
		const section = (path: string) => `### ${path}\n\n**Values:** \`true\`, \`false\`<br />\n**Default:** \`false\`\n`;
		const {errors, notes} = check({
			'panel-xml.mdx': `## Keys\n\n${section('Input.Shared')}`,
			'variables.mdx': '### L:KLN90B_Power\n\n**Unit:** Number<br />\n**Written by:** the unit\n',
			'controls.mdx': '# Controls\n',
		});
		expect(errors).toEqual([
			'dev/panel-xml.mdx:1: the key Input.OnlyKln89 has no "### Input.OnlyKln89" section under "## Keys"',
			'dev/panel-xml.mdx:1: the key Input.Airdata.BaroSource has no "### Input.Airdata.BaroSource" section under "## Keys"',
			'dev/variables.mdx: the LVar L:KLN90B_Only89 has no "### L:KLN90B_Only89" section',
			expect.stringContaining('dev/variables.mdx:3: the Unit line of L:KLN90B_Power must be'),
			'dev/controls.mdx: the H event KLN90B_ENT_Push has no "### H:KLN90B_ENT_Push" section',
			'dev/controls.mdx: the H event KLN90B_Only89_Push has no "### H:KLN90B_Only89_Push" section',
		]);
		expect(notes).toEqual([]);
	});

	it('says which of these pages do not exist yet', () => {
		expect(check({'index.mdx': ''}).notes).toEqual([
			'panel-xml.mdx does not exist yet, its sections are not checked',
			'variables.mdx does not exist yet, its sections are not checked',
			'controls.mdx does not exist yet, its sections are not checked',
		]);
	});
});

describe('the prefixes', () => {
	it('are the unit\'s own and the others a writer may take for it', () => {
		expect([PREFIX, ...OTHER_PREFIXES].sort()).toEqual(['KLN89B_', 'KLN89_', 'KLN90B_']);
		expect(OTHER_PREFIXES.includes(PREFIX)).toBe(false);
	});
});
