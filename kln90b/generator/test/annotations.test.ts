import {describe, expect, it} from 'vitest';
// @ts-ignore: plain ES module without declarations
import {addMissingEntries, checkAnnotations, generatedNames} from '../lib/annotations.mjs';

const LISTS = {
	hEvents: [{name: 'KLN90B_ENT_Push', group: 'MENU'}],
	lvars: [{name: 'L:KLN90B_XTK', deprecated: false}, {name: 'L:KLN90B_AnnunTest', deprecated: true}],
	simVarsWritten: [{name: 'GPS WP CROSS TRK'}, {name: 'PLANE X'}],
	kEvents: [{name: 'K:GPS_OBS_ON'}],
	simVarsRead: [{name: 'PLANE X'}, {name: 'AIRSPEED TRUE'}],
};

const FULL = () => ({
	hEvents: {KLN90B_ENT_Push: {meaning: 'Presses ENT'}},
	lvars: {'L:KLN90B_XTK': {meaning: 'Cross track'}, 'L:KLN90B_AnnunTest': {meaning: 'Self-test', replacement: 'x'}},
	simVars: {'GPS WP CROSS TRK': {meaning: 'm'}, 'PLANE X': {meaning: 'p'}, 'AIRSPEED TRUE': {meaning: 'a'}},
	kEvents: {'K:GPS_OBS_ON': {meaning: 'k'}},
});

describe('generatedNames', () => {
	it('lists H events without prefix, and a SimVar once whether written, read or both', () => {
		expect(generatedNames(LISTS)).toEqual({
			hEvents: ['KLN90B_ENT_Push'],
			lvars: ['L:KLN90B_XTK', 'L:KLN90B_AnnunTest'],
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
		delete (annotations.lvars as any)['L:KLN90B_XTK'];
		expect(checkAnnotations(names, annotations).errors).toEqual([
			expect.stringContaining('annotations.lvars: no entry for the generated name "L:KLN90B_XTK"'),
		]);
	});

	it('fails for an entry that names nothing generated, and for an entry in the wrong section', () => {
		const annotations = FULL();
		(annotations.hEvents as any)['KLN90B_Gone_Push'] = {meaning: 'x'};
		(annotations.kEvents as any)['GPS WP CROSS TRK'] = {meaning: 'x'};
		expect(checkAnnotations(names, annotations).errors).toEqual([
			expect.stringContaining('annotations.hEvents: the entry "KLN90B_Gone_Push" names nothing generated'),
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

	it('allows an empty meaning and counts it', () => {
		const annotations: any = FULL();
		annotations.simVars['PLANE X'] = {meaning: '  ', unit: 'ft'};
		annotations.hEvents.KLN90B_ENT_Push = {};
		const {errors, unannotated} = checkAnnotations(names, annotations);
		expect(errors).toEqual([]);
		expect(unannotated).toEqual([{section: 'hEvents', name: 'KLN90B_ENT_Push'}, {section: 'simVars', name: 'PLANE X'}]);
	});

	it('fails for an unknown field, a field that is no string and an unknown section', () => {
		const annotations: any = FULL();
		annotations.lvars['L:KLN90B_XTK'] = {meaning: 'x', mening: 'typo', unit: 3};
		annotations.extra = {};
		expect(checkAnnotations(names, annotations).errors).toEqual([
			expect.stringContaining('"extra" is no section'),
			expect.stringContaining('"mening" is no field'),
			expect.stringContaining('annotations.lvars.L:KLN90B_XTK.unit: not a string'),
		]);
	});
});

describe('addMissingEntries', () => {
	const names = generatedNames(LISTS);

	it('adds an empty entry for each missing name, with the fields of its section, and a replacement for a deprecated LVar', () => {
		const added: any = addMissingEntries(names, {}, ['L:KLN90B_AnnunTest']);
		expect(added.hEvents).toEqual({KLN90B_ENT_Push: {meaning: ''}});
		expect(added.lvars).toEqual({
			'L:KLN90B_XTK': {meaning: '', unit: '', values: '', sign: ''},
			'L:KLN90B_AnnunTest': {meaning: '', unit: '', values: '', sign: '', replacement: ''},
		});
		expect(checkAnnotations(names, added).errors).toEqual([]);
	});

	it('keeps what is written, adds only what is missing and leaves an entry of no name for the check to report', () => {
		const written: any = FULL();
		delete written.kEvents['K:GPS_OBS_ON'];
		written.hEvents.KLN90B_Gone_Push = {meaning: 'old'};
		const added: any = addMissingEntries(names, written, []);
		expect(added.lvars).toEqual(written.lvars);
		expect(added.kEvents).toEqual({'K:GPS_OBS_ON': {meaning: '', unit: '', values: '', sign: ''}});
		expect(added.hEvents).toEqual({KLN90B_ENT_Push: {meaning: 'Presses ENT'}, KLN90B_Gone_Push: {meaning: 'old'}});
		expect(checkAnnotations(names, added).errors).toEqual([expect.stringContaining('KLN90B_Gone_Push')]);
	});
});
