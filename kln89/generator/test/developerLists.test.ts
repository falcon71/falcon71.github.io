// The extraction on the pinned submodule: the committed files are what it yields, and an independent look at the source
// finds no name the lists lack.
import {readFileSync} from 'node:fs';
import path from 'node:path';
import {describe, expect, it} from 'vitest';
import {SITE, VENDOR} from '../lib/paths.ts';
// @ts-ignore: plain ES module without declarations
import {formatList, LIST_FILES} from '../../../shared/generator/developer/listFiles.mjs';
// @ts-ignore: plain ES module without declarations
import {buildLists, readHEvents, UNIT} from '../lib/developerLists.mjs';
// @ts-ignore: plain ES module without declarations
import {directorySource} from '../lib/source.mjs';

const GENERATED = path.join(SITE, 'src', 'data', 'developers', 'generated');
const source = directorySource(VENDOR);
const {lists, panelXml, files} = buildLists(source);

const read = (file: string) => readFileSync(path.join(VENDOR, file), 'utf8');
const matches = (text: string, pattern: RegExp) => [...text.matchAll(pattern)].map(m => m[1]);
const sorted = (values: Iterable<string>) => [...new Set(values)].sort();

describe('the generated files', () => {
	it.each(Object.entries(LIST_FILES) as [string, string][])('%s is what the pinned source yields', (list, file) => {
		expect(readFileSync(path.join(GENERATED, file), 'utf8').replaceAll('\r\n', '\n')).toBe(`${formatList((lists as any)[list])}\n`);
	});

	it('panel.xml is the sample of the pinned source', () => {
		const text = (bytes: Buffer) => bytes.toString('utf8').replaceAll('\r\n', '\n');
		expect(text(readFileSync(path.join(GENERATED, 'panel.xml')))).toBe(text(panelXml));
	});
});

describe('against an independent look at the source', () => {
	it('has every event string of HEvents.ts', () => {
		const declared = matches(read('kln89/src/HEvents.ts'), /^export const \w+ = "(KLN90B_\w+)"/gm);
		expect(declared).toContain('KLN90B_ENT_Push');
		expect(lists.hEvents.map((e: any) => e.name)).toEqual(declared);
		expect(sorted(matches(read('kln89/src/HEvents.ts'), /"(KLN90B_\w*)"/g))).toEqual(sorted(declared));
	});

	it('says which control an event with a borrowed name belongs to', () => {
		const nameOf = (constant: string) => readHEvents(source).find((e: any) => e.constant === constant)?.name;
		expect([nameOf('EVT_OBS'), nameOf('EVT_NRST')]).toEqual(['KLN90B_LeftLargeKnob_Left', 'KLN90B_LeftLargeKnob_Right']);
	});

	it('has every LVar template of LVars.ts', () => {
		const declared = matches(read('kln89/src/LVars.ts'), /`L:\$\{prefix\}(\w+)`/g).map(name => `L:KLN90B_${name}`);
		expect(declared).toContain('L:KLN90B_Power');
		expect(lists.lvars.map((l: any) => l.name)).toEqual(declared);
	});

	it('has every name a call in the files the unit reaches gives as a text, and no other but the names of panel.xml', () => {
		const code = files.map(read).join('\n').replace(/^\s*(\/\/|\*|\/\*).*$/gm, '');
		const NAME = '(?:\'([^\']+)\'|"([^"]+)"|`([^`]+)`)';
		const named = (call: string) => sorted([...code.matchAll(new RegExp(`(?:${call})\\(\\s*${NAME}`, 'g'))]
			.map(m => (m[1] ?? m[2] ?? m[3]).replace(/\$\{(\w+)\}/g, '<$1>')));
		expect(named('GetSimVarValue|\\.read')).toEqual(sorted(lists.simVarsRead.filter((s: any) => !s.dynamic).map((s: any) => s.name)));
		expect(named('SetSimVarValue|\\.write').filter(name => !name.startsWith('K:'))).toEqual(sorted(lists.simVarsWritten.map((s: any) => s.name)));
		expect(sorted(matches(code, /'(K:\w+)'/g))).toEqual(lists.kEvents.map((k: any) => k.name));
	});

	it('has every key the parser names in a getter, once', () => {
		const parser = read(UNIT.panelKeys.file);
		expect(lists.panelKeys.map((k: any) => k.path).sort()).toEqual(matches(parser, /\.get(?!Text)\w+\("([\w.]+)"/g).sort());
	});

	it('has the keys in the order of the sample', () => {
		const paths = lists.panelKeys.map((k: any) => k.path);
		expect(paths[0]).toBe('Approval');
		expect(paths[paths.indexOf('Input.Airdata.IsInterfaced') + 1]).toBe('Input.Airdata.BaroSource');
		const elements = matches(read('kln89/cfg/panel.xml').replace(/<!--[\s\S]*?-->/g, ''), /<(\w+)>[^<]*<\/\1>/g).filter(name => name !== 'Name');
		expect(lists.panelKeys.filter((k: any) => k.inSample).map((k: any) => k.path.split('.').at(-1))).toEqual(elements);
	});
});

// Each test extracts the lists several times, next to the capture tests that load the machine
describe('the whole unit', {timeout: 60_000}, () => {
	/** The lists of the pinned source with a line added to one file */
	const listsWith = (file: string, line: string) => buildLists({
		...source, bytes: (name: string) => name === file ? Buffer.from(`${read(file)}\n${line}`) : source.bytes(name),
	}).lists;

	it('is read from its entry point on, the core as far as the unit imports it', () => {
		const names = (added: any) => added.simVarsRead.map((s: any) => s.name);
		expect(names(listsWith('kln89/src/KLN89B.tsx', "SimVar.GetSimVarValue('NEW', SimVarValueType.Bool);"))).toContain('NEW');
		expect(names(listsWith('klncore/src/TickController.ts', "SimVar.GetSimVarValue('NEW', SimVarValueType.Bool);"))).toContain('NEW');
		const unused = {...source, bytes: (name: string) => name === 'klncore/src/Unused.ts' ? Buffer.from("SimVar.GetSimVarValue('NEW', SimVarValueType.Bool);") : source.bytes(name)};
		expect(names(buildLists(unused).lists).includes('NEW')).toBe(false);
	});

	it('stops when the folder of the receiver has another name', () => {
		const text = (bytes: Buffer) => Buffer.from(bytes.toString('utf8').replace(/(from ['"][^'"]*\/)gps\//g, '$1receiver/'));
		const renamed = {...source, bytes: (name: string) => {
			const bytes = source.bytes(name.replace('klncore/src/receiver/', 'klncore/src/gps/'));
			return bytes === null || !/\.tsx?$/.test(name) ? bytes : text(bytes);
		}};
		expect(() => buildLists(renamed)).toThrow(/No file of klncore\/src\/gps\/ reads a SimVar/);
	});

	it('stops at an event or a key that another file names', () => {
		expect(() => listsWith('kln89/src/KLN89BCore.ts', 'const evt = "KLN90B_New_Push";')).toThrow(/kln89\/src\/KLN89BCore.ts:\d+: "KLN90B_New_Push" looks like an H event/);
		expect(() => listsWith('kln89/src/KLN89BCore.ts', 'const key = new PanelXmlReader(null, "").getText("New");')).toThrow(/PanelXmlReader is used outside/);
	});
});
