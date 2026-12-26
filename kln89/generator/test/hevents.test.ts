import {describe, expect, it} from 'vitest';
// @ts-ignore: plain ES module without declarations
import {checkNoOtherEvents, extractHEvents, publicHEvents} from '../lib/hevents.mjs';
// @ts-ignore: plain ES module without declarations
import {createProject} from '../lib/project.mjs';
// @ts-ignore: plain ES module without declarations
import {memorySource} from '../lib/source.mjs';

const PREFIXES = {publicPrefix: 'KLN90B_', internalPrefix: 'KLN89_Internal_'};
const extract = (text: string) => extractHEvents(text, PREFIXES);

const FIXTURE = [
	'/**',
	' * The events. export const EVT_NONE = "KLN90B_None";',
	' *',
	' * TEMPORARY: the names are borrowed.',
	' */',
	'',
	'//POWER (a knob with OFF and ON; the brightness is automatic, with its minimum on SET 11)',
	'export const EVT_POWER = "KLN90B_Power_Toggle";',
	'export const EVT_POWER_ON = "KLN90B_Power_On"; //Intended for hardware',
	'',
	'//BUTTONS TEMPORARY: until there is an aircraft',
	'export const EVT_OBS = "KLN90B_LeftLargeKnob_Left"; //TEMPORARY: no such button',
	'//export const EVT_OLD = "KLN90B_Old_Push";',
	'',
	'//KEYBOARD (keyboard mode: a feature of the',
	'//The toggle is the right one',
	'/** What the event does */',
	'export const EVT_KEYBOARD = "KLN90B_RightKeyboard_Toggle";',
	'',
	'//L KNOB #83: a note',
	'export const EVT_L = "KLN90B_L";',
	'',
	'//INTERNAL (sent by the unit)',
	'export const EVT_SCAN_LEFT = "KLN89_Internal_Scan_Left";',
	'/** A letter */',
	'export const EVT_KEY = "KLN89_Internal_Key";',
].join('\n');

describe('extractHEvents', () => {
	it('reads constant, name and a clean group of each event in file order', () => {
		expect(extract(FIXTURE)).toEqual([
			{constant: 'EVT_POWER', name: 'KLN90B_Power_Toggle', group: 'POWER', internal: false},
			{constant: 'EVT_POWER_ON', name: 'KLN90B_Power_On', group: 'POWER', internal: false},
			{constant: 'EVT_OBS', name: 'KLN90B_LeftLargeKnob_Left', group: 'BUTTONS', internal: false},
			{constant: 'EVT_KEYBOARD', name: 'KLN90B_RightKeyboard_Toggle', group: 'KEYBOARD', internal: false},
			{constant: 'EVT_L', name: 'KLN90B_L', group: 'L KNOB', internal: false},
			{constant: 'EVT_SCAN_LEFT', name: 'KLN89_Internal_Scan_Left', group: 'INTERNAL', internal: true},
			{constant: 'EVT_KEY', name: 'KLN89_Internal_Key', group: 'INTERNAL', internal: true},
		]);
	});

	it('leaves the internal events out of the public ones', () => {
		expect(publicHEvents(extract(FIXTURE)).map((e: any) => e.name)).toEqual([
			'KLN90B_Power_Toggle', 'KLN90B_Power_On', 'KLN90B_LeftLargeKnob_Left', 'KLN90B_RightKeyboard_Toggle', 'KLN90B_L',
		]);
	});

	it('stops at a line in a form it does not know', () => {
		expect(() => extract('//A\nexport const EVT_X = "KLN90B_X" + "_Push";')).toThrow(/HEvents.ts:2: a line in a form this extraction does not know/);
		expect(() => extract('//A\nexport const EVT_X = `KLN90B_X`;')).toThrow(/HEvents.ts:2: a line in a form/);
		expect(() => extract('//A\nexport function evt() {}')).toThrow(/HEvents.ts:2: a line in a form/);
		expect(() => extract('//A\n/** x */ export const EVT_X = "KLN90B_X";')).toThrow(/HEvents.ts:2: a line in a form/);
		expect(() => extract('//A\n/*\n*/ export const EVT_X = "KLN90B_X";')).toThrow(/HEvents.ts:3: a line in a form/);
	});

	it('stops at a block comment that is never closed', () => {
		expect(() => extract('//A\nexport const EVT_X = "KLN90B_X";\n/** open\nexport const EVT_Y = "KLN90B_Y";')).toThrow(/HEvents.ts:3: the block comment is never closed/);
	});

	it('stops at a name with neither prefix, and at a public one that says it is internal', () => {
		for (const name of ['KLN89_Scan', 'Other_X', 'KLN90B-X', 'KLN90B_', 'KLN89_Internal_', 'KLN90B_Internal_X', 'KLN89_Internal_Key:']) {
			expect(() => extract(`//A\nexport const EVT_X = "${name}";`)).toThrow(`HEvents.ts:2: the event name "${name}" is in a form`);
		}
	});

	it('stops at a comment that would head a group in the middle of one', () => {
		const text = (between: string) => `//A\nexport const EVT_X = "KLN90B_X";\n${between}//The other button\nexport const EVT_Y = "KLN90B_Y";`;
		expect(() => extract(text(''))).toThrow(/HEvents.ts:3: "\/\/The other button" would head a group/);
		expect(() => extract(text('/** Y */\n'))).toThrow(/HEvents.ts:4: .* would head a group/);
		expect(() => extract('//A\n/** X */\n//The button\nexport const EVT_X = "KLN90B_X";')).toThrow(/HEvents.ts:3: .* would head a group/);
		expect(extract(text('\n')).map((e: any) => e.group)).toEqual(['A', 'The other button']);
	});

	it('stops at a comment block that is no group name', () => {
		expect(() => extract('//Power: knob\nexport const EVT_X = "KLN90B_X";')).toThrow(/HEvents.ts:1: .*no group name/);
		expect(() => extract('//TEMPORARY\nexport const EVT_X = "KLN90B_X";')).toThrow(/no group name/);
	});

	it('stops at an event before any group, a second declaration and an empty file', () => {
		expect(() => extract('export const EVT_X = "KLN90B_X";')).toThrow(/before any group/);
		expect(() => extract('//A\nexport const EVT_X = "KLN90B_X";\nexport const EVT_Y = "KLN90B_X";')).toThrow(/event name KLN90B_X is declared twice/);
		expect(() => extract('//A\nexport const EVT_X = "KLN90B_X";\nexport const EVT_X = "KLN90B_Y";')).toThrow(/constant EVT_X is declared twice/);
		expect(() => extract('//A\n')).toThrow(/no events/);
	});
});

describe('checkNoOtherEvents', () => {
	const check = (text: string) => {
		const project = createProject(memorySource({'u/HEvents.ts': 'export const EVT_X = "KLN90B_X";', 'u/LVars.ts': 'const P = "KLN90B_";', 'u/a.ts': text}));
		checkNoOtherEvents(project, ['u/HEvents.ts', 'u/LVars.ts', 'u/a.ts'].map(project.file), {...PREFIXES, file: 'u/HEvents.ts', prefixFiles: ['u/LVars.ts']});
	};

	it('lets the declarations, the shared prefix and other strings pass', () => {
		expect(check('const a = `${EVT_KEY}:x`; const b = "KLN90B"; // "KLN90B_X"')).toBeUndefined();
	});

	it('stops at the name of an event in another file', () => {
		expect(() => check('\nconst a = "KLN90B_Y";')).toThrow(/u\/a.ts:2: "KLN90B_Y" looks like an H event/);
		expect(() => check('const a = `KLN90B_${x}`;')).toThrow(/u\/a.ts:1: "KLN90B_" looks like/);
		expect(() => check('const a = "KLN89_Internal_Z";')).toThrow(/looks like an H event/);
		expect(() => check('const a = "H:Other";')).toThrow(/looks like an H event/);
	});
});
