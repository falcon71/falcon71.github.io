import {describe, expect, it} from 'vitest';
// @ts-ignore: plain ES module without declarations
import {addMissingEntries, checkAnnotations, generatedNames} from '../developer/annotations.mjs';

const LISTS = {
	hEvents: [{name: 'KLN90B_ENT_Push', group: 'MENU'}],
	lvars: [{name: 'L:KLN90B_XTK', deprecated: false}, {name: 'L:KLN90B_AnnunTest', deprecated: true}],
	simVarsWritten: [{name: 'GPS WP CROSS TRK'}, {name: 'PLANE X'}],
	kEvents: [{name: 'K:GPS_OBS_ON'}],
	simVarsRead: [{name: 'PLANE X'}, {name: 'AIRSPEED TRUE'}],
};

const FULL = () => ({
	simVars: {'GPS WP CROSS TRK': {meaning: 'm'}, 'PLANE X': {meaning: 'p'}, 'AIRSPEED TRUE': {meaning: 'a'}},
	kEvents: {'K:GPS_OBS_ON': {meaning: 'k'}},
});

describe('generatedNames', () => {
	it('lists a SimVar once whether written, read or both, and has no H events or LVars, whose pages are written by hand', () => {
		expect(generatedNames(LISTS)).toEqual({
			simVars: ['AIRSPEED TRUE', 'GPS WP CROSS TRK', 'PLANE X'],
			kEvents: ['K:GPS_OBS_ON'],
		});
	});
});

describe('checkAnnotations', () => {
	const names = generatedNames(LISTS);

	it('accepts a complete file', () => {
		expect(checkAnnotations(names, FULL())).toEqual({errors: [], unannotated: []});
	});

	it('fails for a generated name without an entry, naming section and name', () => {
		const annotations = FULL();
		delete (annotations.simVars as any)['PLANE X'];
		expect(checkAnnotations(names, annotations).errors).toEqual([
			expect.stringContaining('annotations.simVars: no entry for the generated name "PLANE X"'),
		]);
	});

	it('fails for an entry that names nothing generated, and for an entry in the wrong section', () => {
		const annotations = FULL();
		(annotations.simVars as any)['GONE'] = {meaning: 'x'};
		(annotations.kEvents as any)['GPS WP CROSS TRK'] = {meaning: 'x'};
		expect(checkAnnotations(names, annotations).errors).toEqual([
			expect.stringContaining('annotations.simVars: the entry "GONE" names nothing generated'),
			expect.stringContaining('annotations.kEvents: the entry "GPS WP CROSS TRK" names nothing generated'),
		]);
	});

	it('fails for a missing section as for each of its names', () => {
		const annotations: any = FULL();
		delete annotations.kEvents;
		expect(checkAnnotations(names, annotations).errors).toEqual([expect.stringContaining('annotations.kEvents: no entry for the generated name "K:GPS_OBS_ON"')]);
	});

	it('takes no section for the panel.xml keys, whose page is written by hand', () => {
		const annotations: any = FULL();
		annotations.panelKeys = {'Input.ObsSource': {meaning: 'o'}};
		expect(checkAnnotations(names, annotations).errors).toEqual([expect.stringContaining('annotations: "panelKeys" is no section')]);
	});

	it('takes no section for the H events and LVars either', () => {
		const annotations: any = {...FULL(), hEvents: {}, lvars: {}};
		expect(checkAnnotations(names, annotations).errors).toEqual([
			expect.stringContaining('"hEvents" is no section'),
			expect.stringContaining('"lvars" is no section'),
		]);
	});

	it('allows an empty meaning and counts it', () => {
		const annotations: any = FULL();
		annotations.simVars['PLANE X'] = {meaning: '  ', unit: 'ft'};
		annotations.kEvents['K:GPS_OBS_ON'] = {};
		const {errors, unannotated} = checkAnnotations(names, annotations);
		expect(errors).toEqual([]);
		expect(unannotated).toEqual([{section: 'simVars', name: 'PLANE X'}, {section: 'kEvents', name: 'K:GPS_OBS_ON'}]);
	});

	it('fails for an unknown field, a field that is no string and an unknown section', () => {
		const annotations: any = FULL();
		annotations.simVars['PLANE X'] = {meaning: 'x', mening: 'typo', unit: 3};
		annotations.extra = {};
		expect(checkAnnotations(names, annotations).errors).toEqual([
			expect.stringContaining('"extra" is no section'),
			expect.stringContaining('"mening" is no field'),
			expect.stringContaining('annotations.simVars.PLANE X.unit: not a string'),
		]);
	});
});

describe('addMissingEntries', () => {
	const names = generatedNames(LISTS);

	it('adds an empty entry for each missing name, with the fields of its section, and none for the H events and LVars', () => {
		const added: any = addMissingEntries(names, {});
		expect(Object.keys(added)).toEqual(['simVars', 'kEvents']);
		expect(added.kEvents).toEqual({'K:GPS_OBS_ON': {meaning: '', unit: '', values: '', sign: ''}});
		expect(added.simVars['PLANE X']).toEqual({meaning: '', unit: '', values: '', sign: ''});
		expect(checkAnnotations(names, added).errors).toEqual([]);
	});

	it('keeps what is written, adds only what is missing and leaves an entry of no name for the check to report', () => {
		const written: any = FULL();
		delete written.kEvents['K:GPS_OBS_ON'];
		written.simVars.GONE = {meaning: 'old'};
		const added: any = addMissingEntries(names, written);
		expect(added.simVars).toEqual({...written.simVars});
		expect(added.kEvents).toEqual({'K:GPS_OBS_ON': {meaning: '', unit: '', values: '', sign: ''}});
		expect(checkAnnotations(names, added).errors).toEqual([expect.stringContaining('GONE')]);
	});

});
