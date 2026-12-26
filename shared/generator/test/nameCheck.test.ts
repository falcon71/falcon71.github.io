import {describe, expect, it} from 'vitest';
// @ts-ignore: plain ES module without declarations
import {checkAnnotationText, checkPage, knownNames} from '../developer/nameCheck.mjs';

const LISTS = {
	hEvents: [{name: 'KLN90B_ENT_Push'}],
	lvars: [{name: 'L:KLN90B_XTK'}],
	panelKeys: [
		{path: 'VFROnly'},
		{path: 'Input.ObsSource'},
		{path: 'Input.ExternalSwitches.AppArmSwitchInstalled'},
		{path: 'Output.WriteGPSSimVars'},
	],
};
const ALLOWED = [{name: 'L:KLN90B_Installed', reason: 'written by the package detection snippet'}];
const PREFIXES = {prefix: 'KLN90B_', otherPrefixes: []};
const known = knownNames(LISTS, ALLOWED, PREFIXES);
const check = (text: string) => checkPage('p.mdx', text, known);

describe('knownNames', () => {
	it('prefixes the H events, keeps LVars as written and collects the parents and roots of the key paths', () => {
		expect([...known.names].sort()).toEqual(['H:KLN90B_ENT_Push', 'L:KLN90B_XTK']);
		expect([...known.parents].sort()).toEqual(['Input', 'Input.ExternalSwitches', 'Output']);
		expect([...known.roots].sort()).toEqual(['Input', 'Output']);
	});

	it('requires a reason for each allow list entry', () => {
		expect(() => knownNames(LISTS, [{name: 'L:KLN90B_Installed', reason: ' '}], PREFIXES)).toThrow(/has no reason/);
		expect(() => knownNames(LISTS, [{name: 'L:KLN90B_Installed'} as any], PREFIXES)).toThrow(/has no reason/);
		expect(() => knownNames(LISTS, [{reason: 'x'} as any], PREFIXES)).toThrow(/without a name/);
		expect(() => knownNames(LISTS, [...ALLOWED, ...ALLOWED], PREFIXES)).toThrow(/twice/);
	});
});

describe('checkPage: LVars and H events', () => {
	it('passes a known name, an allowed name and a page without names', () => {
		expect(check('Read `L:KLN90B_XTK`, bind `H:KLN90B_ENT_Push`.\n\nCheck `L:KLN90B_Installed`.')).toEqual([]);
		expect(check('Nothing here.')).toEqual([]);
	});

	it('fails an unknown name in prose, with file and line', () => {
		expect(check('Line one.\n\nSet L:KLN90B_Nonsense now.')).toEqual([expect.stringContaining('p.mdx:3: "L:KLN90B_Nonsense" is no name of the pinned code')]);
	});

	it('fails an LVar name used as an H event and the reverse', () => {
		expect(check('`H:KLN90B_XTK` and `L:KLN90B_ENT_Push`')).toEqual([
			expect.stringContaining('"H:KLN90B_XTK"'),
			expect.stringContaining('"L:KLN90B_ENT_Push"'),
		]);
	});

	it('fails an unknown name in a code block of any language', () => {
		expect(check('```js\nSimVar.GetSimVarValue("L:KLN90B_Bogus", "number");\n```')).toEqual([expect.stringContaining('p.mdx:2: "L:KLN90B_Bogus"')]);
		expect(check('```xml\n<!-- L:KLN90B_Bogus -->\n```')).toEqual([expect.stringContaining('p.mdx:2: "L:KLN90B_Bogus"')]);
	});

	it('does not take a name that merely starts like a known one for it', () => {
		expect(check('`L:KLN90B_XTK2`')).toEqual([expect.stringContaining('"L:KLN90B_XTK2"')]);
	});
});

describe('checkPage: bare event names', () => {
	it('passes a known event as it stands in myevents.txt, and an allowed one', () => {
		expect(check('```txt\nKLN90B_ENT_Push#(>H:KLN90B_ENT_Push)\n```')).toEqual([]);
		expect(checkPage('p.mdx', 'KLN90B_Special', knownNames(LISTS, [{name: 'KLN90B_Special', reason: 'x'}], PREFIXES))).toEqual([]);
	});

	it('fails a misspelled or internal event without the prefix', () => {
		expect(check('`KLN90B_ENT_Pussh`')).toEqual([expect.stringContaining('p.mdx:1: "KLN90B_ENT_Pussh" is no H event')]);
		expect(check('<CustomClientEvent Name="KLN90B_Internal_Key:" />')).toEqual([expect.stringContaining('"KLN90B_Internal_Key"')]);
	});

	it('does not read the name of an LVar or H event with its prefix twice', () => {
		expect(check('`L:KLN90B_XTK` `H:KLN90B_ENT_Push`')).toEqual([]);
	});
});

describe('the prefixes of the names', () => {
	const two = knownNames(LISTS, [{name: 'L:KLN89_Installed', reason: 'x'}], {prefix: 'KLN90B_', otherPrefixes: ['KLN89_', 'KLN89B_']});

	it('looks at a name with a further prefix, as an LVar, an H event and a bare event', () => {
		expect(checkPage('p.mdx', 'Read `L:KLN89_Power`,\nbind `H:KLN89B_ENT_Push`\nor `KLN89_MSG_Push`.', two)).toEqual([
			expect.stringContaining('p.mdx:1: "L:KLN89_Power" is no name of the pinned code'),
			expect.stringContaining('p.mdx:2: "H:KLN89B_ENT_Push" is no name of the pinned code'),
			expect.stringContaining('p.mdx:3: "KLN89_MSG_Push" is no H event of the pinned code'),
		]);
	});

	it('still looks at the names of the unit, and takes an allowed name with a further prefix', () => {
		expect(checkPage('p.mdx', '`L:KLN90B_XTK` `L:KLN90B_Bogus` `L:KLN89_Installed`', two)).toEqual([expect.stringContaining('"L:KLN90B_Bogus"')]);
	});

	it('leaves other prefixes alone when none is given', () => {
		expect(check('`L:KLN89_Power` `KLN89_MSG_Push`')).toEqual([]);
	});

	it('stops at a prefix that is none, and at a generated name no prefix covers', () => {
		expect(() => knownNames(LISTS, [], {prefix: '', otherPrefixes: []})).toThrow('"" is no prefix of names');
		expect(() => knownNames(LISTS, [], {prefix: 'KLN90B_', otherPrefixes: ['KLN89']})).toThrow('"KLN89" is no prefix of names');
		expect(() => knownNames(LISTS, [], {prefix: 'KLN90B_', otherPrefixes: ['KLN 89_']})).toThrow('"KLN 89_" is no prefix of names');
		expect(() => knownNames({...LISTS, hEvents: []}, [], {prefix: 'KLN89_', otherPrefixes: []})).toThrow('The generated name "L:KLN90B_XTK" starts with no prefix');
		expect(() => knownNames(LISTS, [], {prefix: 'KLN89_', otherPrefixes: []})).toThrow('The generated name "H:KLN90B_ENT_Push" starts with no prefix the check looks at (KLN89_)');
	});
});

describe('checkPage: panel.xml key paths', () => {
	it('fails a typo in the first element and a key under the wrong case', () => {
		expect(check('`Ouput.WriteGPSSimVars`')).toEqual([expect.stringContaining('"Ouput.WriteGPSSimVars"')]);
		expect(check('`input.ObsSource`')).toEqual([expect.stringContaining('"input.ObsSource"')]);
	});

	it('does not take a member of another object or a lower-case member for a key', () => {
		expect(check('```js\nconst x = Input.value;\nobj.input.Foo();\n```')).toEqual([]);
		expect(check('`a.Input.Bogus`')).toEqual([]);
	});

	it('passes a key, a parent of a key and an allowed path', () => {
		expect(check('`Input.ObsSource`, `Input.ExternalSwitches.AppArmSwitchInstalled`, `Input.ExternalSwitches`, `Output.WriteGPSSimVars = true`')).toEqual([]);
	});

	it('fails an unknown path in code formatting', () => {
		expect(check('Set `Input.ExternalSwitches.Bogus` first.')).toEqual([expect.stringContaining('p.mdx:1: "Input.ExternalSwitches.Bogus" is no panel.xml key')]);
		expect(check('`Output.WriteGpsSimVars`')).toEqual([expect.stringContaining('"Output.WriteGpsSimVars"')]);
	});

	it('does not check a dotted path in plain prose, nor code of other objects', () => {
		expect(check('See Input.Nonsense in prose.')).toEqual([]);
		expect(check('`SimVar.GetSimVarValue` and `Avionics.Utils.Foo`')).toEqual([]);
	});

	it('checks a dotted path in a code block that is not XML', () => {
		expect(check('```js\n// needs Output.Nonsense\n```')).toEqual([expect.stringContaining('p.mdx:2: "Output.Nonsense"')]);
	});

	it('does not check the name of a key alone', () => {
		expect(check('`AppArmSwitchInstalled` is required.')).toEqual([]);
	});

	it('honors the allow list for paths', () => {
		const withPath = knownNames(LISTS, [...ALLOWED, {name: 'Input.Legacy', reason: 'named for a migration'}], PREFIXES);
		expect(checkPage('p.mdx', '`Input.Legacy`', withPath)).toEqual([]);
	});
});

describe('checkPage: XML blocks', () => {
	const block = (xml: string, info = 'xml') => `Text\n\n\`\`\`${info}\n${xml}\n\`\`\`\n`;

	it('passes a snippet with its parents', () => {
		const xml = '<PlaneHTMLConfig>\n  <Instrument>\n    <Name>KLN90B</Name>\n    <VFROnly>false</VFROnly>\n    <Input>\n      <ExternalSwitches>\n        <AppArmSwitchInstalled>true</AppArmSwitchInstalled>\n      </ExternalSwitches>\n    </Input>\n  </Instrument>\n</PlaneHTMLConfig>';
		expect(check(block(xml))).toEqual([]);
	});

	it('fails an unknown element and names its path and line', () => {
		const xml = '<Instrument>\n  <Input>\n    <ObsSource>1</ObsSource>\n    <Bogus>1</Bogus>\n  </Input>\n</Instrument>';
		expect(check(block(xml))).toEqual([expect.stringContaining('p.mdx:7: the element Input.Bogus is no panel.xml key')]);
	});

	it('fails a known key under the wrong parent', () => {
		expect(check(block('<Instrument><Output><ObsSource>1</ObsSource></Output></Instrument>'))).toEqual([expect.stringContaining('Output.ObsSource')]);
	});

	it('accepts a fragment without Instrument where a key path ends, and rejects one that ends nowhere', () => {
		expect(check(block('<ExternalSwitches>\n  <AppArmSwitchInstalled>true</AppArmSwitchInstalled>\n</ExternalSwitches>'))).toEqual([]);
		expect(check(block('<ObsSource>1</ObsSource>'))).toEqual([]);
		expect(check(block('<ExternalSwitches><Nope>true</Nope></ExternalSwitches>'))).toEqual([expect.stringContaining('ExternalSwitches.Nope')]);
	});

	it('does not read an element out of a comment', () => {
		expect(check(block('<Instrument>\n  <!-- <Bogus>1</Bogus> -->\n  <VFROnly>true</VFROnly>\n</Instrument>'))).toEqual([]);
	});

	it('checks an XML fragment in a block that is tagged html or not at all', () => {
		expect(check(block('<Instrument><Bogus>1</Bogus></Instrument>', 'html'))).toEqual([expect.stringContaining('Bogus')]);
		expect(check(block('<Instrument><Bogus>1</Bogus></Instrument>', ''))).toEqual([expect.stringContaining('Bogus')]);
		expect(check(block('cd C:/x', ''))).toEqual([]);
	});

	it('checks a block whose title merely mentions panel.xml or no file, and skips one that names another file', () => {
		const bad = '<Instrument><Bogus>1</Bogus></Instrument>';
		expect(check(block(bad, 'xml title="KLN90B panel.xml snippet"'))).toEqual([expect.stringContaining('Bogus')]);
		expect(check(block(bad, 'xml title="Snippet"'))).toEqual([expect.stringContaining('Bogus')]);
		expect(check(block(bad, 'xml title="sound.xml"'))).toEqual([]);
	});

	it('does not match a fragment at the middle of an element name', () => {
		expect(check(block('<Source>1</Source>'))).toEqual([expect.stringContaining('the element Source')]);
	});

	it('does not match a key inside Instrument at the end of another path', () => {
		expect(check(block('<Instrument><ExternalSwitches><AppArmSwitchInstalled>true</AppArmSwitchInstalled></ExternalSwitches></Instrument>')))
			.toEqual([expect.stringContaining('the element ExternalSwitches is no panel.xml key'), expect.stringContaining('the element ExternalSwitches.AppArmSwitchInstalled is no panel.xml key')]);
	});

	it('numbers the lines right after a multi-line comment', () => {
		const xml = '<Instrument>\n<!-- one\ntwo\nthree -->\n<Bogus>1</Bogus>\n</Instrument>';
		expect(check(block(xml))).toEqual([expect.stringContaining('p.mdx:8: the element Bogus')]);
	});

	it('skips a block titled with another file, and checks one titled panel.xml', () => {
		expect(check(block('<AvionicSounds><Sound>x</Sound></AvionicSounds>', 'xml title="sound.xml"'))).toEqual([]);
		expect(check(block('<Instrument><Bogus>1</Bogus></Instrument>', 'xml title="cfg/panel.xml"'))).toEqual([expect.stringContaining('Bogus')]);
	});

	it('reports an XML block that cannot be read', () => {
		expect(check(block('<Instrument><Input></Instrument>'))).toEqual([expect.stringContaining('the XML block cannot be read')]);
	});

	it('does not end a block at a shorter fence and reports one that is never closed', () => {
		expect(check('````xml\n```\n<Instrument><Bogus>1</Bogus></Instrument>\n````')).toEqual([expect.stringContaining('Bogus')]);
		expect(check('```xml\n<Instrument>')).toEqual([expect.stringContaining('never closed')]);
	});
});

describe('checkAnnotationText', () => {
	const entry = (field: string, text: string) => ({lvars: {'L:KLN90B_XTK': {[field]: text}}});

	it('passes names of the pinned code in any text field, also key paths in plain text', () => {
		expect(checkAnnotationText(entry('meaning', 'Needs Input.ObsSource. Use L:KLN90B_XTK with H:KLN90B_ENT_Push.'), known)).toEqual([]);
		expect(checkAnnotationText(entry('notes', 'L:KLN90B_XTK and GPS APPROACH MODE 3'), known)).toEqual([]);
	});

	it('fails an unknown name or path with the entry and the field', () => {
		expect(checkAnnotationText(entry('requires', 'Output.WriteGpsSimVars'), known)).toEqual([
			expect.stringContaining('annotations.json lvars.L:KLN90B_XTK.requires: "Output.WriteGpsSimVars" is no panel.xml key'),
		]);
		expect(checkAnnotationText(entry('notes', 'L:KLN90B_Typo'), known)).toEqual([expect.stringContaining('"L:KLN90B_Typo"')]);
		expect(checkAnnotationText(entry('notes', 'Bind KLN90B_ENT_Pussh'), known)).toEqual([expect.stringContaining('"KLN90B_ENT_Pussh"')]);
	});

	it('copes with backticks, other fields and no annotations', () => {
		expect(checkAnnotationText(entry('meaning', 'a `b` c'), known)).toEqual([]);
		expect(checkAnnotationText({}, known)).toEqual([]);
	});
});
