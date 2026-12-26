import {join} from 'node:path';
import {describe, expect, it} from 'vitest';
// @ts-ignore: plain ES module without declarations
import {checkControlsPage, checkLvarPage, checkSectionPages, expectedLvarLines} from '../developer/developerSections.mjs';

const LVARS = [
	{name: 'L:KLN90B_XTK', direction: 'written', valueTypes: ['NM'], deprecated: false},
	{name: 'L:KLN90B_Brightness', direction: 'both', valueTypes: ['Number'], deprecated: false},
	{name: 'L:KLN90B_AnnunTest', direction: 'written', valueTypes: ['Bool'], deprecated: true},
	{name: 'L:KLN90B_ObsSource', direction: 'read', valueTypes: ['Enum'], deprecated: false},
];
const EVENTS = [{name: 'KLN90B_ENT_Push', group: 'MENU'}, {name: 'KLN90B_Brt_Inc', group: 'POWER'}];

type LVar = (typeof LVARS)[number];
const lvarSection = (l: LVar, prose = 'Meaning.') =>
	`### ${l.name}\n\n${expectedLvarLines(l).join('\n')}\n${l.deprecated ? '**Deprecated:** Use `L:KLN90B_MsgLight`.\n' : ''}\n${prose}\n`;
const eventSection = (e: {name: string}, prose = 'Meaning.') => `### H:${e.name}\n\n${prose}\n`;
const variables = (lvars = LVARS) => `# Variables\n\n## Output\n\n${lvars.map(l => lvarSection(l)).join('\n')}`;
const controls = (events = EVENTS, lvars: LVar[] = []) =>
	`# Controls\n\n## Menu\n\n${events.map(e => eventSection(e)).join('\n')}\n## Animation\n\n${lvars.map(l => lvarSection(l)).join('\n')}`;
const PREFIX = 'KLN90B_';
const checkV = (text: string, lvars = LVARS) => checkLvarPage('v.mdx', text, lvars, PREFIX);
const checkC = (text: string) => checkControlsPage('c.mdx', text, EVENTS, LVARS, PREFIX);

describe('expectedLvarLines', () => {
	it('writes the unit as generated and who writes it, with the break on the second line only when a third follows', () => {
		expect(expectedLvarLines(LVARS[0])).toEqual(['**Unit:** NM<br />', '**Written by:** the unit']);
		expect(expectedLvarLines(LVARS[1])).toEqual(['**Unit:** Number<br />', '**Written by:** the unit and your aircraft']);
		expect(expectedLvarLines(LVARS[2])).toEqual(['**Unit:** Bool<br />', '**Written by:** the unit<br />']);
		expect(expectedLvarLines(LVARS[3])).toEqual(['**Unit:** Enum<br />', '**Written by:** your aircraft']);
	});

	it('stops at an LVar with more than one value type, and at a direction it does not know', () => {
		expect(() => expectedLvarLines({...LVARS[0], valueTypes: ['Bool', 'Number']})).toThrow(/L:KLN90B_XTK has 2 value types.*the form of the Unit line has none/);
		expect(() => expectedLvarLines({...LVARS[0], direction: 'sideways'})).toThrow(/direction "sideways"/);
	});
});

describe('checkLvarPage', () => {
	it('passes a page whose sections are the list, in its order, with the generated lines', () => {
		expect(checkV(variables())).toEqual([]);
	});

	it('ignores other headings, and a heading inside a code block', () => {
		const text = `${variables()}\n### Other\n\n\`\`\`md\n### L:KLN90B_Fake\n\`\`\`\n#### L:KLN90B_Deeper\n`;
		expect(checkV(text)).toEqual([]);
	});

	it('fails an LVar without a section, naming it', () => {
		expect(checkV(variables(LVARS.filter(l => l.name !== 'L:KLN90B_Brightness')))).toEqual([expect.stringContaining('v.mdx: the LVar L:KLN90B_Brightness has no "### L:KLN90B_Brightness" section')]);
	});

	it('fails a section the list lacks, with its line, and one in code formatting', () => {
		const extra = `${variables()}\n### L:KLN90B_Gone\n\nText.\n`;
		expect(checkV(extra)).toEqual([expect.stringMatching(/^v\.mdx:\d+: the section "L:KLN90B_Gone" is no LVar of the generated list$/)]);
		const coded = checkV(variables().replace('### L:KLN90B_XTK', '### `L:KLN90B_XTK`'));
		expect(coded).toContainEqual(expect.stringContaining('(write the name as plain text, without code formatting)'));
	});

	it('fails a second section for the same LVar', () => {
		const text = `${variables()}\n${lvarSection(LVARS[0])}`;
		expect(checkV(text)).toEqual([expect.stringMatching(/the LVar L:KLN90B_XTK has a second section \(the first is at line \d+\)/)]);
	});

	it('fails an LVar out of order, naming the first one out of place', () => {
		const text = variables([LVARS[1], LVARS[0], LVARS[2], LVARS[3]]);
		expect(checkV(text)).toEqual([expect.stringContaining('the section "L:KLN90B_XTK" is out of order; the list has it before "L:KLN90B_Brightness"')]);
	});

	it('fails a wrong Unit line and a wrong Written by line, with the expected text', () => {
		const wrongUnit = checkV(variables().replace('**Unit:** NM<br />', '**Unit:** Nautical miles<br />'));
		expect(wrongUnit).toEqual([expect.stringContaining('the Unit line of L:KLN90B_XTK must be\n    **Unit:** NM<br />\n  and is\n    **Unit:** Nautical miles<br />')]);
		const wrongWriter = checkV(variables().replace('**Written by:** the unit and your aircraft', '**Written by:** the unit'));
		expect(wrongWriter).toEqual([expect.stringContaining('the Written by line of L:KLN90B_Brightness must be')]);
	});

	it('fails when the lines are missing, or the blank line is', () => {
		expect(checkV(variables().replace('**Unit:** NM<br />\n', ''))).toContainEqual(expect.stringContaining('the Unit line of L:KLN90B_XTK'));
		expect(checkV(variables().replace('### L:KLN90B_XTK\n\n', '### L:KLN90B_XTK\n'))).toContainEqual(expect.stringContaining('the Unit line of L:KLN90B_XTK'));
	});

	it('fails a deprecated LVar without its Deprecated line, and a non-deprecated one with it', () => {
		const without = checkV(variables().replace(/\*\*Deprecated:\*\*[^\n]*\n/, ''));
		expect(without).toEqual([expect.stringContaining('L:KLN90B_AnnunTest is deprecated, so its third line must start with **Deprecated:**')]);
		const extra = checkV(variables().replace('**Written by:** the unit\n', '**Written by:** the unit<br />\n**Deprecated:** Use `x`.\n'));
		expect(extra).toContainEqual(expect.stringContaining('L:KLN90B_XTK is not deprecated in the generated list'));
	});

	it('does not read the lines of the next section as the lines of one without them', () => {
		const text = '# V\n\n### L:KLN90B_XTK\n\n### L:KLN90B_Brightness\n\n**Unit:** Number<br />\n**Written by:** the unit and your aircraft\n';
		expect(checkV(text, LVARS.slice(0, 2))).toContainEqual(expect.stringContaining('the Unit line of L:KLN90B_XTK must be'));
	});

	it('stops with an error for an LVar with more than one value type', () => {
		expect(() => checkV(variables(), [{...LVARS[0], valueTypes: ['Bool', 'Number']}])).toThrow(/value types/);
	});
});

describe('checkControlsPage', () => {
	it('passes a page with a section for each H event, in order, and no LVar sections', () => {
		expect(checkC(controls())).toEqual([]);
	});

	it('passes LVar sections that are a subset of the list in its order, with H events and groups around them', () => {
		expect(checkC(controls(EVENTS, [LVARS[1], LVARS[3]]))).toEqual([]);
	});

	it('fails an H event without a section, naming it', () => {
		expect(checkC(controls([EVENTS[0]]))).toEqual([expect.stringContaining('c.mdx: the H event KLN90B_Brt_Inc has no "### H:KLN90B_Brt_Inc" section')]);
	});

	it('fails an H event section that the list lacks, a second one, and one out of order', () => {
		expect(checkC(`${controls()}\n### H:KLN90B_Gone_Push\n\nText.\n`)).toEqual([expect.stringContaining('the section "H:KLN90B_Gone_Push" is no H event of the generated list')]);
		expect(checkC(`${controls()}\n${eventSection(EVENTS[0])}`)).toEqual([expect.stringContaining('the H event H:KLN90B_ENT_Push has a second section')]);
		expect(checkC(controls([EVENTS[1], EVENTS[0]]))).toEqual([expect.stringContaining('the section "H:KLN90B_ENT_Push" is out of order')]);
	});

	it('wants the H: prefix in the heading, as plain text', () => {
		expect(checkC(controls().replace('### H:KLN90B_ENT_Push', '### KLN90B_ENT_Push'))).toContainEqual(expect.stringContaining('the H event KLN90B_ENT_Push has no "### H:KLN90B_ENT_Push" section'));
		expect(checkC(controls().replace('### H:KLN90B_ENT_Push', '### `H:KLN90B_ENT_Push`'))).toContainEqual(expect.stringContaining('without code formatting'));
	});

	it('fails an LVar section that the list lacks, a second one, one out of order and one with wrong lines', () => {
		expect(checkC(`${controls()}\n### L:KLN90B_Gone\n\nText.\n`)).toEqual([expect.stringContaining('the section "L:KLN90B_Gone" is no LVar of the generated list')]);
		expect(checkC(controls(EVENTS, [LVARS[0], LVARS[0]]))).toEqual([expect.stringContaining('the LVar L:KLN90B_XTK has a second section')]);
		expect(checkC(controls(EVENTS, [LVARS[3], LVARS[1]]))).toEqual([expect.stringContaining('the section "L:KLN90B_Brightness" is out of order')]);
		expect(checkC(controls(EVENTS, [LVARS[0]]).replace('**Unit:** NM<br />', '**Unit:** Metres<br />'))).toEqual([expect.stringContaining('the Unit line of L:KLN90B_XTK')]);
	});

	it('has no fixed lines for an H event: any prose passes', () => {
		const text = controls().replace('### H:KLN90B_ENT_Push\n\nMeaning.', '### H:KLN90B_ENT_Push\n\n**Unit:** anything\n');
		expect(checkC(text)).toEqual([]);
	});
});

describe('the form of the lines', () => {
	const xtk = (body: string) => `# V\n\n### L:KLN90B_XTK\n${body}`;
	const one = [LVARS[0]];

	it('wants a blank line after the heading and after the last fixed line', () => {
		expect(checkV(xtk('\n**Unit:** NM<br />\n**Written by:** the unit\n\nProse.\n'), one)).toEqual([]);
		expect(checkV(xtk('**Unit:** NM<br />\n**Written by:** the unit\n\nProse.\n'), one)).toContainEqual(expect.stringContaining('v.mdx:4: a blank line must follow the heading of L:KLN90B_XTK'));
		expect(checkV(xtk('\n**Unit:** NM<br />\n**Written by:** the unit\nProse.\n'), one)).toEqual([expect.stringContaining('v.mdx:7: a blank line must follow the last fixed line of L:KLN90B_XTK')]);
		expect(checkV(xtk('\n**Unit:** NM<br />\n**Written by:** the unit\n'), one)).toEqual([]);
	});

	it('wants a blank line after the Deprecated line, and a replacement in it', () => {
		const dep = (third: string, after = '\nProse.\n') => `# V\n\n### L:KLN90B_AnnunTest\n\n**Unit:** Bool<br />\n**Written by:** the unit<br />\n${third}\n${after}`;
		const lvar = [LVARS[2]];
		expect(checkLvarPage('v.mdx', dep('**Deprecated:** Use `L:KLN90B_MsgLight`.'), lvar, PREFIX)).toEqual([]);
		expect(checkLvarPage('v.mdx', dep('**Deprecated:**'), lvar, PREFIX)).toEqual([expect.stringContaining('name the replacement')]);
		expect(checkLvarPage('v.mdx', dep('**Deprecated:** Use `x`.', 'Prose.\n'), lvar, PREFIX)).toEqual([expect.stringContaining('v.mdx:8: a blank line must follow the last fixed line')]);
	});

	it('accepts no indentation or tab before a fixed line', () => {
		expect(checkV(xtk('\n  **Unit:** NM<br />\n**Written by:** the unit\n'), one)).toEqual([expect.stringContaining('the Unit line of L:KLN90B_XTK must be')]);
		expect(checkV(xtk('\n**Unit:** NM<br />\n\t**Written by:** the unit\n'), one)).toEqual([expect.stringContaining('the Written by line of L:KLN90B_XTK must be')]);
	});

	it('does not let a section take the lines of the next heading', () => {
		const text = '# V\n\n### L:KLN90B_XTK\n\n### L:KLN90B_Brightness\n\n**Unit:** Number<br />\n**Written by:** the unit and your aircraft\n';
		const errors = checkV(text, LVARS.slice(0, 2));
		expect(errors).toContainEqual(expect.stringMatching(/the Unit line of L:KLN90B_XTK must be\n.*\n  and is\n    \(empty\)/));
	});
});

describe('the prefix of the unit', () => {
	it('decides which headings are sections of names, on both pages', () => {
		const lvars = [{name: 'L:ABC_XTK', direction: 'written', valueTypes: ['NM'], deprecated: false}];
		const text = '### L:ABC_XTK\n\n**Unit:** NM<br />\n**Written by:** the unit\n';
		expect(checkLvarPage('v.mdx', `${text}\n### L:ABC_Gone\n\n### L:KLN90B_Gone\n`, lvars, 'ABC_')).toEqual([
			'v.mdx:6: the section "L:ABC_Gone" is no LVar of the generated list',
		]);
		expect(checkControlsPage('c.mdx', `### H:ABC_ENT_Push\n\n### H:ABC_Gone\n\n### L:ABC_Gone\n\n### H:KLN90B_Gone\n`, [{name: 'ABC_ENT_Push'}], lvars, 'ABC_')).toEqual([
			'c.mdx:3: the section "H:ABC_Gone" is no H event of the generated list',
			'c.mdx:5: the section "L:ABC_Gone" is no LVar of the generated list',
		]);
	});
});

describe('fences', () => {
	const fake = (open: string, inner: string, close: string) => `${variables()}\n${open}\n${inner}\n### L:KLN90B_Fake\n${close}\n`;

	it('closes a fence only with the same character', () => {
		expect(checkV(fake('```', '~~~', '```'))).toEqual([]);
	});

	it('closes a fence only with one at least as long', () => {
		expect(checkV(fake('````', '```', '````'))).toEqual([]);
	});

	it('closes a fence with a longer one of the same character', () => {
		expect(checkV(fake('```', '', '````'))).toEqual([]);
		expect(checkV(`${fake('```', '', '```')}\n### L:KLN90B_Open\n`)).toContainEqual(expect.stringContaining('L:KLN90B_Open'));
	});
});

describe('checkSectionPages', () => {
	const pages: Record<string, string> = {[join('/p', 'variables.mdx')]: variables(), [join('/p', 'controls.mdx')]: controls(EVENTS, [LVARS[1]])};
	const run = (lists: {lvars: LVar[]; hEvents: {name: string}[]}, files = pages) =>
		checkSectionPages('/p', '/', lists, PREFIX, (path: string) => path in files, (path: string) => files[path]);

	it('checks the Variables page against the LVars and the Controls page against the H events and LVars', () => {
		expect(run({lvars: LVARS, hEvents: EVENTS})).toEqual({errors: [], notes: []});
		const noEvents = run({lvars: LVARS, hEvents: []});
		expect(noEvents.errors).toEqual([expect.stringContaining('p/controls.mdx:'), expect.stringContaining('p/controls.mdx:')]);
	});

	it('fails for no LVars at all, on both pages', () => {
		const {errors} = run({lvars: [], hEvents: EVENTS});
		expect(errors.some(e => e.startsWith('p/variables.mdx:') && e.includes('is no LVar of the generated list'))).toBe(true);
		expect(errors.some(e => e.startsWith('p/controls.mdx:') && e.includes('is no LVar of the generated list'))).toBe(true);
	});

	it('skips a page that does not exist, with a note', () => {
		expect(run({lvars: LVARS, hEvents: EVENTS}, {[join('/p', 'controls.mdx')]: pages[join('/p', 'controls.mdx')]})).toEqual({
			errors: [], notes: ['variables.mdx does not exist yet, its sections are not checked'],
		});
	});
});
