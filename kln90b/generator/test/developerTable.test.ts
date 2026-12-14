import {describe, expect, it} from 'vitest';
import {buildTable, type Annotations, type Lists} from '../../src/lib/developerTable.ts';

const LISTS: Lists = {
	hEvents: [
		{name: 'KLN90B_ENT_Push', group: 'MENU'},
		{name: 'KLN90B_Brt_Inc', group: 'POWER'},
	],
	lvars: [
		{name: 'L:KLN90B_XTK', direction: 'written', valueTypes: ['NM'], writeVia: [{port: 'arinc429Tx', gated: false}], readVia: [], deprecated: false},
		{name: 'L:KLN90B_AnnunTest', direction: 'written', valueTypes: ['Bool'], writeVia: [{port: 'sim', gated: false}], readVia: [], deprecated: true},
		{name: 'L:KLN90B_ObsSource', direction: 'both', valueTypes: ['Number'], writeVia: [], readVia: ['direct'], deprecated: false},
	],
	simVarsWritten: [
		{name: 'GPS WP CROSS TRK', valueTypes: ['Meters'], writeVia: [{port: 'analogNav', gated: true}]},
		{name: 'GPS OVERRIDDEN', valueTypes: ['Bool'], writeVia: [{port: 'sim', gated: false}, {port: 'sim', gated: true}]},
		{name: 'GPS HEARTBEAT', valueTypes: ['Bool'], writeVia: [{port: 'sim', gated: false}]},
	],
	kEvents: [{name: 'K:VOR1_SET', valueTypes: ['Number'], writeVia: [{port: 'arinc429Tx', gated: false}]}],
	simVarsRead: [
		{name: 'AIRSPEED TRUE', valueTypes: ['Knots'], readVia: ['airdata'], source: 'interface'},
		{name: 'PLANE LATITUDE', valueTypes: ['Degree'], readVia: ['direct'], source: 'receiver'},
		{name: 'ATC MODEL', valueTypes: ['String'], readVia: ['direct'], source: 'direct'},
	],
	panelKeys: [
		{path: 'Input.ObsSource', kind: 'choice', values: ['0', '1', '2'], default: '1', inSample: true},
		{path: 'Input.ElectricitySimVar', kind: 'string', values: [], default: '', inSample: true},
		{path: 'Input.HeadingInput', kind: 'boolean-or-simvar', values: ['true', 'false', 'a SimVar name'], default: 'false', inSample: true, trueSimVar: 'PLANE HEADING DEGREES GYRO'},
		{path: 'Input.Name', kind: 'string', values: [], default: 'x', inSample: false},
		{path: 'VFROnly', kind: 'boolean', values: ['true', 'false'], default: 'false', inSample: true},
	],
};

const ANNOTATIONS: Annotations = {
	hEvents: {KLN90B_ENT_Push: {meaning: 'Presses ENT.', notes: 'Latches.'}},
	lvars: {
		'L:KLN90B_XTK': {meaning: 'Cross track.', unit: 'nautical miles', values: '-99.9 to 99.9', sign: 'Positive: fly left.'},
		'L:KLN90B_AnnunTest': {meaning: 'Self-test lit.', replacement: 'L:KLN90B_MsgLight'},
	},
	simVars: {'GPS WP CROSS TRK': {meaning: 'Deviation.', unit: 'meters'}},
	panelKeys: {
		'Input.ObsSource': {meaning: 'Source.', requires: 'Input.HeadingInput'},
		'Input.ElectricitySimVar': {values: '  '},
		'Input.Name': {values: 'A name'},
	},
};

const texts = (rows: {text: string}[][]) => rows.map(row => row.map(cell => cell.text));

describe('buildTable', () => {
	it('shows the H events of a group without the group column, with the prefix and the meaning', () => {
		const table = buildTable('hEvents', LISTS, ANNOTATIONS, {group: 'MENU'});
		expect(table.columns).toEqual(['Event', 'Meaning']);
		expect(texts(table.rows)).toEqual([['H:KLN90B_ENT_Push', 'Presses ENT. Latches.']]);
		expect(table.rows[0][0].code).toBe(true);
	});

	it('shows all H events with their group, annotated or not', () => {
		const table = buildTable('hEvents', LISTS, ANNOTATIONS);
		expect(table.columns).toEqual(['Event', 'Group', 'Meaning']);
		expect(texts(table.rows)).toEqual([['H:KLN90B_ENT_Push', 'MENU', 'Presses ENT. Latches.'], ['H:KLN90B_Brt_Inc', 'POWER', '']]);
	});

	it('takes an H event name with or without its prefix, in the order given', () => {
		const table = buildTable('hEvents', LISTS, ANNOTATIONS, {names: ['H:KLN90B_Brt_Inc', 'KLN90B_ENT_Push']});
		expect(texts(table.rows).map(r => r[0])).toEqual(['H:KLN90B_Brt_Inc', 'H:KLN90B_ENT_Push']);
	});

	it('merges type, unit, values, sign, direction and a deprecation with its replacement into an LVar row', () => {
		const table = buildTable('lvars', LISTS, ANNOTATIONS, {names: ['L:KLN90B_AnnunTest', 'L:KLN90B_XTK']});
		expect(table.columns).toEqual(['LVar', 'Type and unit', 'Values', 'Direction', 'Meaning']);
		expect(texts(table.rows)).toEqual([
			['L:KLN90B_AnnunTest', 'Bool', '', 'Unit writes', 'Deprecated. Use L:KLN90B_MsgLight. Self-test lit.'],
			['L:KLN90B_XTK', 'NM, nautical miles', '-99.9 to 99.9 Positive: fly left.', 'Unit writes', 'Cross track.'],
		]);
	});

	it('filters LVars by direction', () => {
		expect(texts(buildTable('lvars', LISTS, ANNOTATIONS, {direction: 'both'}).rows).map(r => r[0])).toEqual(['L:KLN90B_ObsSource']);
		expect(texts(buildTable('lvars', LISTS, ANNOTATIONS, {direction: 'read'}).rows)).toEqual([]);
		expect(texts(buildTable('lvars', LISTS, ANNOTATIONS, {direction: 'both'}).rows)[0][3]).toBe('Both');
	});

	it('says whether Output.WriteGPSSimVars gates a SimVar: yes, no or partly', () => {
		const table = buildTable('simVarsWritten', LISTS, ANNOTATIONS);
		expect(table.columns).toEqual(['SimVar', 'Type and unit', 'Values', 'Gated by Output.WriteGPSSimVars', 'Meaning']);
		expect(texts(table.rows).map(r => [r[0], r[3]])).toEqual([['GPS WP CROSS TRK', 'Yes'], ['GPS OVERRIDDEN', 'Partly'], ['GPS HEARTBEAT', 'No']]);
		expect(texts(table.rows)[0]).toEqual(['GPS WP CROSS TRK', 'Meters, meters', '', 'Yes', 'Deviation.']);
	});

	it('names K events and finds an unannotated one', () => {
		const table = buildTable('kEvents', LISTS, ANNOTATIONS);
		expect(table.columns[0]).toBe('K event');
		expect(texts(table.rows)).toEqual([['K:VOR1_SET', 'Number', '', 'No', '']]);
	});

	it('filters the SimVars the unit reads by source', () => {
		expect(texts(buildTable('simVarsRead', LISTS, ANNOTATIONS, {source: 'receiver'}).rows).map(r => r[0])).toEqual(['PLANE LATITUDE']);
		expect(texts(buildTable('simVarsRead', LISTS, ANNOTATIONS, {source: 'interface'}).rows).map(r => r[0])).toEqual(['AIRSPEED TRUE']);
	});

	it('filters by the direct source too, and shows no gating for a list without ports', () => {
		expect(texts(buildTable('simVarsRead', LISTS, ANNOTATIONS, {source: 'direct'}).rows).map(r => r[0])).toEqual(['ATC MODEL']);
		const noPorts = {...LISTS, simVarsWritten: [{name: 'X', valueTypes: ['Bool'], writeVia: []}]};
		expect(texts(buildTable('simVarsWritten', noPorts, ANNOTATIONS).rows)[0][3]).toBe('');
	});

	it('shows panel.xml keys with values, default and what they require', () => {
		const table = buildTable('panelKeys', LISTS, ANNOTATIONS);
		expect(table.columns).toEqual(['Key', 'Values', 'Default', 'Meaning']);
		expect(texts(table.rows)).toEqual([
			['Input.ObsSource', '0, 1, 2', '1', 'Source. Input.HeadingInput'],
			['Input.ElectricitySimVar', 'Text', '(empty)', ''],
			['Input.HeadingInput', 'true, false, a SimVar name true = PLANE HEADING DEGREES GYRO.', 'false', ''],
			['Input.Name', 'A name', 'x', ''],
			['VFROnly', 'true, false', 'false', ''],
		]);
	});

	it('stops at a name the list does not have under the filter, so that a page cannot show less than it says', () => {
		expect(() => buildTable('lvars', LISTS, ANNOTATIONS, {names: ['L:KLN90B_Nope']})).toThrow(/no entry "L:KLN90B_Nope"/);
		expect(() => buildTable('lvars', LISTS, ANNOTATIONS, {names: ['L:KLN90B_XTK'], direction: 'both'})).toThrow(/no entry "L:KLN90B_XTK"/);
	});
});
