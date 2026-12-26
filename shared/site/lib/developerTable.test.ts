import {describe, expect, it} from 'vitest';
import {buildTable, type Annotations, type Lists} from './developerTable.ts';

const LISTS: Lists = {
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
	simVars: {'GPS WP CROSS TRK': {meaning: 'Deviation.', unit: 'meters'}},
};

const texts = (rows: {text: string}[][]) => rows.map(row => row.map(cell => cell.text));

describe('buildTable', () => {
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

	it('shows panel.xml keys with values and default, and no annotations', () => {
		const table = buildTable('panelKeys', LISTS, ANNOTATIONS);
		expect(table.columns).toEqual(['Key', 'Values', 'Default']);
		expect(texts(table.rows)).toEqual([
			['Input.ObsSource', '0, 1, 2', '1'],
			['Input.ElectricitySimVar', 'Text', '(empty)'],
			['Input.HeadingInput', 'true, false, a SimVar name true = PLANE HEADING DEGREES GYRO.', 'false'],
			['Input.Name', 'Text', 'x'],
			['VFROnly', 'true, false', 'false'],
		]);
	});

	it('shows the limits of a number and the letters of a name, and stops at a kind it does not know', () => {
		const key = {values: [], default: '', inSample: true};
		const rows = (panelKeys: Lists['panelKeys']) => texts(buildTable('panelKeys', {...LISTS, panelKeys}, ANNOTATIONS).rows);
		expect(rows([
			{...key, path: 'A', kind: 'number', min: 0, max: 33},
			{...key, path: 'B', kind: 'number', min: 1, max: 99, whole: true, default: '1'},
			{...key, path: 'C', kind: 'name', default: 'x'},
		])).toEqual([
			['A', 'A number from 0 to 33', '(empty)'],
			['B', 'A whole number from 1 to 99', '1'],
			['C', 'Letters, digits and _', 'x'],
		]);
		expect(() => rows([{...key, path: 'A', kind: 'number', min: 0}])).toThrow('the panel.xml key A is a number without two limits');
		expect(() => rows([{...key, path: 'B', kind: 'number', max: 9}])).toThrow('the panel.xml key B is a number without two limits');
		expect(() => rows([{...key, path: 'A', kind: 'date'}])).toThrow('the panel.xml key A has the kind "date"');
	});

	it('stops at a name the list does not have under the filter, so that a page cannot show less than it says', () => {
		expect(() => buildTable('simVarsWritten', LISTS, ANNOTATIONS, {names: ['GPS NOPE']})).toThrow(/no entry "GPS NOPE"/);
		expect(() => buildTable('simVarsRead', LISTS, ANNOTATIONS, {names: ['AIRSPEED TRUE'], source: 'receiver'})).toThrow(/no entry "AIRSPEED TRUE"/);
	});
});
