import {describe, expect, it} from 'vitest';
import {buildNames as build, type NamesFilter, type NamesList} from './developerNames.ts';

const LISTS = {
	simVarsWritten: [
		{name: 'GPS WP CROSS TRK', valueTypes: ['Meters'], writeVia: [{port: 'analogNav', gated: true}]},
		{name: 'GPS OVERRIDDEN', valueTypes: ['Bool'], writeVia: [{port: 'sim', gated: false}, {port: 'sim', gated: true}]},
		{name: 'GPS HEARTBEAT', valueTypes: ['Bool'], writeVia: [{port: 'sim', gated: false}]},
		{name: 'GPS ETA', valueTypes: ['Seconds'], writeVia: [{port: 'a', gated: true}, {port: 'b', gated: true}]},
		{name: 'NO PORTS', valueTypes: ['Bool'], writeVia: []},
	],
	kEvents: [
		{name: 'K:GPS_OBS_ON', valueTypes: ['Bool'], writeVia: [{port: 'navData', gated: true}]},
		{name: 'K:VOR1_SET', valueTypes: ['Number'], writeVia: [{port: 'arinc429Tx', gated: false}]},
	],
	simVarsRead: [
		{name: '<Input.ElectricitySimVar>', valueTypes: ['Bool'], readVia: ['power'], source: 'interface', dynamic: true},
		{name: 'AIRSPEED TRUE', valueTypes: ['Knots'], readVia: ['airdata'], source: 'interface'},
		{name: 'ENG FUEL FLOW PPH:<i>', valueTypes: ['PPH'], readVia: ['rs232In'], source: 'interface'},
		{name: '<VFROnly>', valueTypes: ['Bool'], readVia: [], source: 'interface', dynamic: true},
		{name: '<Input.Aux2Var>', valueTypes: ['Bool'], readVia: [], source: 'interface', dynamic: true},
		{name: 'PLANE LATITUDE', valueTypes: ['Degree'], readVia: ['direct'], source: 'receiver'},
	],
	panelKeys: [
		{path: 'Input.ElectricitySimVar', kind: 'string', values: [], default: '', inSample: true},
		{path: 'Input.Aux2Var', kind: 'string', values: [], default: '', inSample: true},
		{path: 'VFROnly', kind: 'boolean', values: ['true', 'false'], default: 'false', inSample: true},
	],
};

const SITE = {panelXmlPage: '/kln90b/developers/panel-xml/', partlyGated: {'GPS OVERRIDDEN': true}, neverRead: []};
const buildNames = (list: NamesList, lists: any, filter?: NamesFilter) => build(list, lists, SITE, filter);

const names = (items: ReturnType<typeof buildNames>) => items.map(i => (i.kind === 'name' ? i.name : `key:${i.path}`));

describe('buildNames', () => {
	it('keeps the order of the generated list', () => {
		expect(names(buildNames('simVarsWritten', LISTS))).toEqual(['GPS WP CROSS TRK', 'GPS OVERRIDDEN', 'GPS HEARTBEAT', 'GPS ETA', 'NO PORTS']);
		expect(names(buildNames('kEvents', LISTS))).toEqual(['K:GPS_OBS_ON', 'K:VOR1_SET']);
	});

	it('lists a SimVar as gated when every port is gated, a portless one as not gated, and GPS OVERRIDDEN, partly gated, as gated by exception', () => {
		expect(names(buildNames('simVarsWritten', LISTS, {gated: true}))).toEqual(['GPS WP CROSS TRK', 'GPS OVERRIDDEN', 'GPS ETA']);
		expect(names(buildNames('simVarsWritten', LISTS, {gated: false}))).toEqual(['GPS HEARTBEAT', 'NO PORTS']);
	});

	it('shows every written SimVar exactly once across the two gated lists', () => {
		const both = [...names(buildNames('simVarsWritten', LISTS, {gated: true})), ...names(buildNames('simVarsWritten', LISTS, {gated: false}))];
		expect(both.sort()).toEqual(names(buildNames('simVarsWritten', LISTS)).sort());
	});

	it('stops at a partly gated name that is no exception, in either list and without a filter', () => {
		const partly = {name: 'GPS NEW', valueTypes: ['Bool'], writeVia: [{port: 'a', gated: true}, {port: 'b', gated: false}]};
		const lists = {...LISTS, simVarsWritten: [...LISTS.simVarsWritten, partly]};
		for (const gated of [true, false, undefined]) expect(() => buildNames('simVarsWritten', lists, {gated})).toThrow(/"GPS NEW" is written through gated and ungated ports/);
		const kEvents = [{...partly, name: 'K:NEW'}];
		expect(() => buildNames('kEvents', {...LISTS, kEvents}, {gated: true})).toThrow(/"K:NEW"/);
		expect(buildNames('simVarsWritten', {...LISTS, simVarsWritten: [{...partly, name: 'GPS OVERRIDDEN'}]}, {gated: true})).toHaveLength(1);
	});

	it('takes the exceptions and the page of the keys from the site', () => {
		const no = {...SITE, partlyGated: {'GPS OVERRIDDEN': false}};
		expect(names(build('simVarsWritten', LISTS as any, no, {gated: false}))).toEqual(['GPS OVERRIDDEN', 'GPS HEARTBEAT', 'NO PORTS']);
		expect(() => build('simVarsWritten', LISTS as any, {...SITE, partlyGated: {}})).toThrow(/"GPS OVERRIDDEN" is written through gated and ungated ports/);
		expect(build('simVarsRead', LISTS as any, {...SITE, panelXmlPage: '/x/'})[0]).toEqual({kind: 'key', path: 'Input.ElectricitySimVar', href: '/x/#inputelectricitysimvar'});
	});

	it('stops at a stale exception: GPS OVERRIDDEN no longer partly gated, or gone', () => {
		const all = (gated: boolean) => ({...LISTS, simVarsWritten: LISTS.simVarsWritten.map(e => (e.name === 'GPS OVERRIDDEN' ? {...e, writeVia: [{port: 'sim', gated}]} : e))});
		expect(() => buildNames('simVarsWritten', all(true), {gated: true})).toThrow(/PARTLY_GATED names "GPS OVERRIDDEN"/);
		expect(() => buildNames('simVarsWritten', all(false), {gated: false})).toThrow(/PARTLY_GATED names "GPS OVERRIDDEN"/);
		const gone = {...LISTS, simVarsWritten: LISTS.simVarsWritten.filter(e => e.name !== 'GPS OVERRIDDEN')};
		expect(() => buildNames('simVarsWritten', gone)).toThrow(/PARTLY_GATED names "GPS OVERRIDDEN"/);
	});

	it('filters K events by gating too', () => {
		expect(names(buildNames('kEvents', LISTS, {gated: false}))).toEqual(['K:VOR1_SET']);
	});

	it('turns a placeholder into the panel.xml key, linked by its path in lower case without dots', () => {
		const [first] = buildNames('simVarsRead', LISTS);
		expect(first).toEqual({kind: 'key', path: 'Input.ElectricitySimVar', href: '/kln90b/developers/panel-xml/#inputelectricitysimvar'});
	});

	it('links a placeholder of a key with one segment, and of one with a digit in a segment', () => {
		const items = buildNames('simVarsRead', LISTS);
		expect(items[3]).toEqual({kind: 'key', path: 'VFROnly', href: '/kln90b/developers/panel-xml/#vfronly'});
		expect(items[4]).toEqual({kind: 'key', path: 'Input.Aux2Var', href: '/kln90b/developers/panel-xml/#inputaux2var'});
	});

	it('stops at an angle-bracket name of a form it does not know', () => {
		const lists = {...LISTS, simVarsRead: [{name: '<Input.X>:index', valueTypes: ['Bool'], readVia: [], source: 'interface'}]};
		expect(() => buildNames('simVarsRead', lists as any)).toThrow(/neither a template/);
	});

	it('keeps a template name as it is', () => {
		expect(buildNames('simVarsRead', LISTS)[2]).toEqual({kind: 'name', name: 'ENG FUEL FLOW PPH:<i>'});
	});

	it('filters the SimVars read by source', () => {
		expect(names(buildNames('simVarsRead', LISTS, {source: 'receiver'}))).toEqual(['PLANE LATITUDE']);
		expect(() => buildNames('simVarsRead', LISTS, {source: 'direct'})).toThrow();
		expect(names(buildNames('simVarsRead', LISTS, {source: 'receiver'}))).toEqual(['PLANE LATITUDE']);
	});

	it('leaves out what the site says the receiver never reads, and stops at an entry that is no read of the receiver', () => {
		const lists = {...LISTS, simVarsRead: [...LISTS.simVarsRead, {name: 'GROUND VELOCITY', valueTypes: ['Knots'], readVia: ['direct'], source: 'receiver'}]};
		const without = {...SITE, neverRead: ['GROUND VELOCITY']};
		expect(names(build('simVarsRead', lists as any, SITE, {source: 'receiver'}))).toEqual(['PLANE LATITUDE', 'GROUND VELOCITY']);
		expect(names(build('simVarsRead', lists as any, without, {source: 'receiver'}))).toEqual(['PLANE LATITUDE']);
		expect(names(build('simVarsRead', lists as any, without))).toEqual(names(buildNames('simVarsRead', LISTS)));
		expect(() => build('simVarsRead', LISTS as any, without)).toThrow(/NEVER_READ names "GROUND VELOCITY"/);
		expect(() => build('simVarsRead', LISTS as any, {...SITE, neverRead: ['AIRSPEED TRUE']})).toThrow(/NEVER_READ names "AIRSPEED TRUE"/);
	});

	it('stops at a placeholder whose key the list does not have', () => {
		const lists = {...LISTS, simVarsRead: [{name: '<Input.Gone>', valueTypes: ['Bool'], readVia: [], source: 'interface'}]};
		expect(() => buildNames('simVarsRead', lists as any)).toThrow(/Input\.Gone/);
	});

	it('stops at an empty list, naming the list and the filter', () => {
		expect(() => buildNames('simVarsRead', LISTS, {source: 'direct'})).toThrow('the list "simVarsRead" with source=direct is empty');
		const ungated = {...LISTS, simVarsWritten: LISTS.simVarsWritten.filter(e => e.name === 'GPS WP CROSS TRK' || e.name === 'GPS OVERRIDDEN')};
		expect(() => buildNames('simVarsWritten', ungated, {gated: false})).toThrow('the list "simVarsWritten" with gated=false is empty');
		expect(() => buildNames('kEvents', {...LISTS, kEvents: []})).toThrow('the list "kEvents" is empty');
	});

	it('stops at a filter that does not belong to the list', () => {
		expect(() => buildNames('simVarsRead', LISTS, {gated: true})).toThrow(/gated/);
		expect(() => buildNames('kEvents', LISTS, {source: 'direct'})).toThrow(/source/);
	});
});
