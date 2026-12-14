import {describe, expect, it} from 'vitest';
// @ts-ignore: plain ES module without declarations
import {extractHEvents, publicHEvents} from '../lib/hevents.mjs';

const FIXTURE = [
	'//POWER',
	'export const EVT_BRT_INC = "KLN90B_Brt_Inc";',
	'export const EVT_POWER_ON = "KLN90B_Power_On"; //Intended for hardware',
	'',
	'//L KNOB',
	'',
	'export const EVT_L_CURSOR = "KLN90B_LeftCursor_Toggle";',
	'//export const EVT_OLD = "KLN90B_Old_Push";',
	'',
	'//KEYBOARD #83',
	'//#83: enter and leave keyboard mode on that side',
	'export const EVT_L_KEYBOARD = "KLN90B_LeftKeyboard_Toggle";',
	'export const EVT_R_KEYBOARD = "KLN90B_RightKeyboard_Toggle";',
	'',
	'//Internal, do not use',
	'export const EVT_R_SCAN_LEFT = "KLN90B_Internal_RightScan_Left";',
	'export const EVT_KEY = "KLN90B_Internal_Key:";',
].join('\n');

describe('extractHEvents', () => {
	const events = extractHEvents(FIXTURE);

	it('reads name, constant and group of each event in file order', () => {
		expect(events.map(e => [e.constant, e.name, e.group])).toEqual([
			['EVT_BRT_INC', 'KLN90B_Brt_Inc', 'POWER'],
			['EVT_POWER_ON', 'KLN90B_Power_On', 'POWER'],
			['EVT_L_CURSOR', 'KLN90B_LeftCursor_Toggle', 'L KNOB'],
			['EVT_L_KEYBOARD', 'KLN90B_LeftKeyboard_Toggle', 'KEYBOARD'],
			['EVT_R_KEYBOARD', 'KLN90B_RightKeyboard_Toggle', 'KEYBOARD'],
			['EVT_R_SCAN_LEFT', 'KLN90B_Internal_RightScan_Left', 'Internal, do not use'],
			['EVT_KEY', 'KLN90B_Internal_Key:', 'Internal, do not use'],
		]);
	});

	it('marks the internal events, the key prefix included, and publicHEvents leaves them out', () => {
		expect(events.filter(e => e.internal).map(e => e.name)).toEqual(['KLN90B_Internal_RightScan_Left', 'KLN90B_Internal_Key:']);
		expect(publicHEvents(events).map(e => e.name)).toEqual([
			'KLN90B_Brt_Inc', 'KLN90B_Power_On', 'KLN90B_LeftCursor_Toggle', 'KLN90B_LeftKeyboard_Toggle', 'KLN90B_RightKeyboard_Toggle',
		]);
	});

	it('ignores a commented-out declaration and does not take it for a group', () => {
		expect(events.map(e => e.name).includes('KLN90B_Old_Push')).toBe(false);
		expect(events.find(e => e.name === 'KLN90B_LeftCursor_Toggle')?.group).toBe('L KNOB');
	});

	it('does not take the second comment line of a block for the group', () => {
		expect(events.find(e => e.name === 'KLN90B_RightKeyboard_Toggle')?.group).toBe('KEYBOARD');
	});

	it('stops at a declaration in a form it does not know', () => {
		expect(() => extractHEvents('//A\nexport const EVT_X = "KLN90B_X" + "_Push";')).toThrow(/form this extraction does not know/);
		expect(() => extractHEvents('//A\nexport function evt() {}')).toThrow(/HEvents.ts:2/);
		expect(() => extractHEvents('//A\nexport const EVT_X = `KLN90B_X`;')).toThrow(/form this extraction does not know/);
	});

	it('stops at a name in a form it does not know', () => {
		expect(() => extractHEvents('//A\nexport const EVT_X = "KLN90B-X";')).toThrow(/event name "KLN90B-X"/);
		expect(() => extractHEvents('//A\nexport const EVT_X = "Other_X";')).toThrow(/event name "Other_X"/);
	});

	it('stops at a comment block that is no group name', () => {
		expect(() => extractHEvents('//Power: knob\nexport const EVT_X = "KLN90B_X";')).toThrow(/no group name/);
	});

	it('stops at an event before any group, a duplicate name and an empty file', () => {
		expect(() => extractHEvents('export const EVT_X = "KLN90B_X";')).toThrow(/before any group/);
		expect(() => extractHEvents('//A\nexport const EVT_X = "KLN90B_X";\nexport const EVT_Y = "KLN90B_X";')).toThrow(/declared twice/);
		expect(() => extractHEvents('//A\n')).toThrow(/no events/);
	});
});
