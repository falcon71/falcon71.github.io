import {describe, expect, it} from 'vitest';
// @ts-ignore: plain ES module without declarations
import {checkPanelKeySections, expectedLines} from '../developer/panelKeySections.mjs';

const KEYS = [
	{path: 'Input.HeadingInput', kind: 'boolean-or-simvar', values: ['true', 'false', 'a SimVar name'], default: 'false', trueSimVar: 'PLANE HEADING DEGREES GYRO'},
	{path: 'BasePath', kind: 'string', values: [], default: 'html_ui/Pages'},
	{path: 'Input.ElectricitySimVar', kind: 'string', values: [], default: ''},
	{path: 'Input.ObsSource', kind: 'choice', values: ['0', '1', '2'], default: '1'},
	{path: 'VFROnly', kind: 'boolean', values: ['true', 'false'], default: 'false'},
];

const section = (key: (typeof KEYS)[number], prose = 'Meaning.') => `### ${key.path}\n\n${expectedLines(key).join('\n')}\n\n${prose}\n`;
const page = (keys = KEYS, after = '## Invalid values\n\nText.\n') => `# Page\n\n## Keys\n\n${keys.map(k => section(k)).join('\n')}\n${after}`;
const check = (text: string, keys = KEYS) => checkPanelKeySections('p.mdx', text, keys);

describe('expectedLines', () => {
	it('writes the fixed form of each kind', () => {
		expect(expectedLines(KEYS[0])).toEqual(['**Values:** `true`, `false`, a SimVar name; `true` means `PLANE HEADING DEGREES GYRO`<br />', '**Default:** `false`']);
		expect(expectedLines(KEYS[1])).toEqual(['**Values:** Text<br />', '**Default:** `html_ui/Pages`']);
		expect(expectedLines(KEYS[2])).toEqual(['**Values:** Text<br />', '**Default:** empty']);
		expect(expectedLines(KEYS[3])).toEqual(['**Values:** `0`, `1`, `2`<br />', '**Default:** `1`']);
		expect(expectedLines(KEYS[4])).toEqual(['**Values:** `true`, `false`<br />', '**Default:** `false`']);
	});

	it('stops at a kind it does not know', () => {
		expect(() => expectedLines({path: 'X', kind: 'date', values: [], default: '1'})).toThrow(/X has the kind "date"/);
	});

	it('writes a number with its limits, whole or not, and a name with its letters', () => {
		expect(expectedLines({path: 'N', kind: 'number', values: [], default: '', min: 0, max: 33}))
			.toEqual(['**Values:** a number from `0` to `33`<br />', '**Default:** empty']);
		expect(expectedLines({path: 'N', kind: 'number', values: [], default: '5', min: -1.5, max: 99, whole: true}))
			.toEqual(['**Values:** a whole number from `-1.5` to `99`<br />', '**Default:** `5`']);
		expect(expectedLines({path: 'P', kind: 'name', values: [], default: 'KLN90B'}))
			.toEqual(['**Values:** letters, digits and `_`<br />', '**Default:** `KLN90B`']);
	});

	it('stops at a number without both limits', () => {
		expect(() => expectedLines({path: 'Input.N', kind: 'number', values: [], default: '1', min: 0})).toThrow('The panel.xml key Input.N is a number without two limits (min 0, max undefined)');
		expect(() => expectedLines({path: 'Input.N', kind: 'number', values: [], default: '1', max: 9})).toThrow('(min undefined, max 9)');
	});
});

describe('checkPanelKeySections', () => {
	it('passes a page whose sections are the list, in its order, with the generated lines', () => {
		expect(check(page())).toEqual([]);
	});

	it('ignores other sections and a level three heading in a code block', () => {
		const text = page(KEYS, '## Other\n\n### Not a key\n\n```md\n### Also not\n```\n');
		expect(check(text)).toEqual([]);
		const inside = page().replace('Meaning.', 'Meaning.\n\n```md\n### Inside a block\n```');
		expect(check(inside)).toEqual([]);
	});

	it('fails a page without the Keys heading', () => {
		expect(check('# Page\n\n### VFROnly\n')).toEqual([expect.stringContaining('p.mdx: there is no "## Keys" heading')]);
	});

	it('fails a key without a section, naming the key', () => {
		const text = page(KEYS.filter(k => k.path !== 'Input.ObsSource'));
		expect(check(text)).toEqual([expect.stringContaining('p.mdx:3: the key Input.ObsSource has no "### Input.ObsSource" section')]);
	});

	it('fails a section that names something else, with its line, and one in code formatting', () => {
		const text = page().replace('### BasePath', '### Basepath');
		const errors = check(text);
		expect(errors).toContainEqual(expect.stringContaining('the section "Basepath" is no panel.xml key'));
		expect(errors).toContainEqual(expect.stringContaining('the key BasePath has no "### BasePath" section'));
		const coded = check(page().replace('### VFROnly', '### `VFROnly`'));
		expect(coded).toContainEqual(expect.stringContaining('the section "`VFROnly`" is no panel.xml key of the generated list (write the path as plain text'));
	});

	it('fails a second section for a key', () => {
		const errors = check(page([...KEYS, KEYS[4]]));
		expect(errors).toEqual([expect.stringMatching(/the key VFROnly has a second section \(the first is at line \d+\)/)]);
	});

	it('fails sections out of the list order, at the first one out of place', () => {
		const swapped = [KEYS[0], KEYS[3], KEYS[1], KEYS[2], KEYS[4]];
		const errors = check(page(swapped));
		expect(errors).toEqual([expect.stringContaining('the section "Input.ObsSource" is out of order; the list has "BasePath" here')]);
	});

	it('fails a Values line that is not the generated one, with the expected and the found text', () => {
		const text = page().replace('**Values:** `0`, `1`, `2`<br />', '**Values:** `0`, `1`<br />');
		const [error, ...rest] = check(text);
		expect(rest).toEqual([]);
		expect(error).toMatch(/^p\.mdx:\d+: the Values line of Input\.ObsSource must be/);
		expect(error).toContain('**Values:** `0`, `1`, `2`<br />');
		expect(error).toContain('and is\n    **Values:** `0`, `1`<br />');
	});

	it('fails a Default line that differs, an empty default written as nothing, and a missing line break', () => {
		expect(check(page().replace('**Default:** `1`', '**Default:** `2`'))).toEqual([expect.stringContaining('the Default line of Input.ObsSource')]);
		expect(check(page().replace('**Default:** empty', '**Default:** `` '))).toEqual([expect.stringContaining('the Default line of Input.ElectricitySimVar')]);
		expect(check(page().replace('**Values:** `0`, `1`, `2`<br />', '**Values:** `0`, `1`, `2`'))).toEqual([expect.stringContaining('the Values line of Input.ObsSource')]);
	});

	it('fails a section whose lines are missing, as empty', () => {
		const text = page().replace(`### VFROnly\n\n${expectedLines(KEYS[4]).join('\n')}\n`, '### VFROnly\n\n');
		const errors = check(text);
		expect(errors).toHaveLength(2);
		expect(errors[0]).toContain('and is\n    (empty)');
	});

	it('reports the line of a difference in the file', () => {
		const text = page();
		const line = text.split('\n').findIndex(l => l.startsWith('**Default:** `1`')) + 1;
		const errors = check(text.replace('**Default:** `1`', '**Default:** `9`'));
		expect(errors[0]).toMatch(new RegExp(`^p\\.mdx:${line}: `));
	});

	it('accepts a change of the list as a failure of the page (a new default)', () => {
		const moved = KEYS.map(k => k.path === 'VFROnly' ? {...k, default: 'true'} : k);
		expect(check(page(), moved)).toEqual([expect.stringContaining('the Default line of VFROnly')]);
	});
});

describe('checkPanelKeySections: details of the reading', () => {
	it('tolerates trailing whitespace on the Values and Default lines', () => {
		const text = page().replace(/^(\*\*(?:Values|Default):\*\*.*)$/gm, '$1   ');
		expect(check(text)).toEqual([]);
	});

	it('closes a code fence only with a line of the same marker, as long and with nothing after it', () => {
		// A line with an info string inside a block does not close it, so the heading after it is still code
		const text = page().replace('Meaning.', 'Meaning.\n\n```md\n```js\n### Inside\n```');
		expect(check(text)).toEqual([]);
		// The block closes at its own marker: a heading after it counts again
		const after = page(KEYS, '## Other\n').replace('## Keys\n', '## Keys\n\n```md\ncode\n```\n');
		expect(check(after)).toEqual([]);
		const extra = page().replace('## Invalid values', '### Extra\n\n## Invalid values');
		expect(check(extra)).toEqual([expect.stringContaining('the section "Extra" is no panel.xml key')]);
	});
});
