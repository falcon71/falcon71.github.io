import {describe, expect, it} from 'vitest';
import {unitDifferences, type DifferenceList, type Unit, type UnitLists} from './unitDifferences.ts';

const names = (...list: string[]) => list.map(name => ({name}));
const KLN89: UnitLists = {
	hEvents: names('KLN90B_OBS_Push', 'KLN90B_ENT_Push', 'KLN90B_ALT_Hold'),
	lvars: names('L:KLN90B_Power', 'L:KLN90B_GpsLight'),
	simVarsWritten: names('GPS Eta', 'GPS NEW'),
	kEvents: names('K:Vor1_Set'),
	simVarsRead: [
		{name: 'NAV OBS:1', source: 'interface'},
		{name: 'PLANE ALTITUDE', source: 'interface'},
		{name: 'LIGHT PANEL', source: 'interface'},
		{name: 'SIM TIME', source: 'direct'},
		{name: 'SURFACE TYPE', source: 'receiver'},
		{name: '<Input.AltimeterSimVar>', source: 'interface'},
	],
	panelKeys: [{path: 'LVarPrefix'}, {path: 'Input.ObsSource'}, {path: 'Input.FuelComputer.FullFuel'}],
};
const KLN90B: UnitLists = {
	hEvents: names('KLN90B_ENT_Push', 'KLN90B_CRSR_Left'),
	lvars: names('L:KLN90B_XTK', 'L:KLN90B_Power'),
	simVarsWritten: names('GPS ETA'),
	kEvents: names('K:GPS_OBS_ON', 'K:VOR1_SET'),
	simVarsRead: [
		{name: 'Nav OBS:1', source: 'interface'},
		{name: 'PLANE ALTITUDE', source: 'receiver'},
		{name: 'AIRSPEED MACH', source: 'interface'},
		{name: 'VELOCITY WORLD X', source: 'receiver'},
	],
	panelKeys: [{path: 'Input.ObsSource'}, {path: 'VFROnly'}],
};
const diff = (list: DifferenceList, only: Unit) => unitDifferences(list, only, {kln89: KLN89, kln90b: KLN90B});

describe('unitDifferences', () => {
	it('lists the H events with H: and the link to their section, in the order of the generated list', () => {
		expect(diff('hEvents', 'kln89')).toEqual([
			{kind: 'name', name: 'H:KLN90B_OBS_Push', href: '/kln89/developers/controls/#hkln90b_obs_push'},
			{kind: 'name', name: 'H:KLN90B_ALT_Hold', href: '/kln89/developers/controls/#hkln90b_alt_hold'},
		]);
		expect(diff('hEvents', 'kln90b')).toEqual([{kind: 'name', name: 'H:KLN90B_CRSR_Left', href: '/kln90b/developers/controls/#hkln90b_crsr_left'}]);
	});

	it('lists the LVars', () => {
		expect(diff('lvars', 'kln89')).toEqual([{kind: 'name', name: 'L:KLN90B_GpsLight', href: '/kln89/developers/variables/#lkln90b_gpslight'}]);
		expect(diff('lvars', 'kln90b')).toEqual([{kind: 'name', name: 'L:KLN90B_XTK', href: '/kln90b/developers/variables/#lkln90b_xtk'}]);
	});

	it('lists the panel.xml keys', () => {
		expect(diff('panelKeys', 'kln89')).toEqual([
			{kind: 'name', name: 'LVarPrefix', href: '/kln89/developers/panel-xml/#lvarprefix'},
			{kind: 'name', name: 'Input.FuelComputer.FullFuel', href: '/kln89/developers/panel-xml/#inputfuelcomputerfullfuel'},
		]);
		expect(diff('panelKeys', 'kln90b')).toEqual([{kind: 'name', name: 'VFROnly', href: '/kln90b/developers/panel-xml/#vfronly'}]);
	});

	it('lists the SimVars and K events written, which have no section of their own', () => {
		expect(diff('simVarsWritten', 'kln89')).toEqual([{kind: 'name', name: 'GPS NEW'}]);
		expect(diff('kEvents', 'kln90b')).toEqual([{kind: 'name', name: 'K:GPS_OBS_ON'}]);
	});

	it('lists the SimVars read outside the receiver model that the other unit reads in no way, whatever their case', () => {
		expect(diff('simVarsRead', 'kln89')).toEqual([
			{kind: 'name', name: 'LIGHT PANEL'},
			{kind: 'name', name: 'SIM TIME'},
			{kind: 'key', path: 'Input.AltimeterSimVar', href: '/kln89/developers/panel-xml/#inputaltimetersimvar'},
		]);
		expect(diff('simVarsRead', 'kln90b')).toEqual([{kind: 'name', name: 'AIRSPEED MACH'}]);
	});

	it('stops at an empty result, naming the list and the unit', () => {
		expect(() => diff('kEvents', 'kln89')).toThrow('UnitDifferences: the list "kEvents" has no name that only the KLN 89 has, so the heading of the page would stand over nothing');
		expect(() => diff('simVarsWritten', 'kln90b')).toThrow('the list "simVarsWritten" has no name that only the KLN 90B has');
	});

	it('stops at a list or a unit it does not know', () => {
		expect(() => diff('lVars' as any, 'kln89')).toThrow('UnitDifferences: "lVars" is no list of names');
		expect(() => diff('lvars', 'kln89b' as any)).toThrow('UnitDifferences: only="kln89b" is no unit (kln89, kln90b)');
	});
});
