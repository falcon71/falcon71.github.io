import {describe, expect, it} from 'vitest';
// @ts-ignore: plain ES module without declarations
import {hardwareFiles} from '../hardwareFiles.mjs';

describe('hardwareFiles', () => {
	it('writes one client event and one preset for each event, in their order', () => {
		const {spadNext, fsuipc} = hardwareFiles([
			{label: 'KLN89_OBS', name: 'KLN90B_LeftLargeKnob_Left'},
			{label: 'KLN89_ENT', name: 'KLN90B_ENT_Push'},
		]);
		expect(spadNext).toBe(
			'<?xml version="1.0" encoding="utf-8"?>\n' +
				'<CustomClientEvents xmlns:xsd="http://www.w3.org/2001/XMLSchema" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">\n' +
				'  <CustomClientEvent Name="KLN89_OBS" EventID="H:KLN90B_LeftLargeKnob_Left" />\n' +
				'  <CustomClientEvent Name="KLN89_ENT" EventID="H:KLN90B_ENT_Push" />\n' +
				'</CustomClientEvents>\n',
		);
		expect(fsuipc).toBe('KLN89_OBS#(>H:KLN90B_LeftLargeKnob_Left)\nKLN89_ENT#(>H:KLN90B_ENT_Push)\n');
	});

	it('stops at a name a file could not hold, at two events of one name and at no events', () => {
		expect(() => hardwareFiles([{label: 'A "quoted" name', name: 'A'}])).toThrow('is not made of letters');
		expect(() => hardwareFiles([{label: 'A', name: 'H:A'}])).toThrow('is not made of letters');
		expect(() => hardwareFiles([{label: 'A', name: 'X'}, {label: 'A', name: 'Y'}])).toThrow('Two events have the label "A"');
		expect(() => hardwareFiles([{label: 'A', name: 'X'}, {label: 'B', name: 'X'}])).toThrow('Two events have the name "X"');
		expect(() => hardwareFiles([])).toThrow('No events');
	});
});
