import {describe, expect, it} from 'vitest';
// @ts-ignore: plain ES module without declarations
import {pathInInstrument, xmlElements} from '../developer/xmlPaths.mjs';

describe('xmlElements', () => {
	it('gives each element its path, leaf flag and line, and skips comments', () => {
		const xml = '<A>\n<!-- <Hidden/> -->\n<B>\n<C>1</C>\n<D/>\n</B>\n</A>';
		expect(xmlElements(xml)).toEqual([
			{path: ['A'], leaf: false, line: 1},
			{path: ['A', 'B'], leaf: false, line: 3},
			{path: ['A', 'B', 'C'], leaf: true, line: 4},
			{path: ['A', 'B', 'D'], leaf: true, line: 5},
		]);
	});

	it('keeps the line numbers across a comment of several lines', () => {
		expect(xmlElements('<A>\n<!-- x\ny\nz -->\n<B/>\n</A>').map((e: any) => e.line)).toEqual([1, 5]);
	});

	it('stops at a closing tag that does not match and at an element never closed', () => {
		expect(() => xmlElements('<A><B></A>')).toThrow(/line 1: <\/A> closes <B>/);
		expect(() => xmlElements('<A></A></B>')).toThrow(/closes nothing/);
		expect(() => xmlElements('<A><B></B>')).toThrow(/<A> is never closed/);
	});
});

describe('pathInInstrument', () => {
	it('cuts the path at Instrument, and gives null for the wrappers and for no Instrument', () => {
		expect(pathInInstrument(['PlaneHTMLConfig', 'Instrument', 'Input', 'ObsSource'])).toEqual(['Input', 'ObsSource']);
		expect(pathInInstrument(['PlaneHTMLConfig', 'Instrument'])).toBeNull();
		expect(pathInInstrument(['Input', 'ObsSource'])).toBeNull();
	});
});
