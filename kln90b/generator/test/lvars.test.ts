import {describe, expect, it} from 'vitest';
// @ts-ignore: plain ES module without declarations
import {extractLVars} from '../lib/lvars.mjs';

const FIXTURE = [
	'//##############',
	'//###Readonly###',
	'//##############',
	'export const LVAR_POWER = "L:KLN90B_Power"; // Boolean, position of the switch',
	'',
	'// Boolean. true if the self-test is shown.',
	'// Deprecated (#451): still written as before',
	'export const LVAR_ANNUN_TEST = "L:KLN90B_AnnunTest";',
	'',
	'//export const LVAR_OLD = "L:KLN90B_Old";',
	'export const LVAR_TRAILING = "L:KLN90B_Trailing"; // Deprecated, use something else',
	'',
	'// A block above two declarations in a row, which says nothing of the kind',
	'export const LVAR_ONE = "L:KLN90B_One";',
	'export const LVAR_TWO = "L:KLN90B_Two";',
].join('\n');

describe('extractLVars', () => {
	it('reads constant, name and the deprecated mark of each LVar in file order', () => {
		expect(extractLVars(FIXTURE)).toEqual([
			{constant: 'LVAR_POWER', name: 'L:KLN90B_Power', deprecated: false},
			{constant: 'LVAR_ANNUN_TEST', name: 'L:KLN90B_AnnunTest', deprecated: true},
			{constant: 'LVAR_TRAILING', name: 'L:KLN90B_Trailing', deprecated: true},
			{constant: 'LVAR_ONE', name: 'L:KLN90B_One', deprecated: false},
			{constant: 'LVAR_TWO', name: 'L:KLN90B_Two', deprecated: false},
		]);
	});

	it('ignores a commented-out declaration', () => {
		expect(extractLVars(FIXTURE).map(l => l.name).includes('L:KLN90B_Old')).toBe(false);
	});

	it('copies nothing of the comments', () => {
		expect(/Boolean|#451|self-test/.test(JSON.stringify(extractLVars(FIXTURE)))).toBe(false);
	});

	it('stops when a deprecated comment block could cover the declaration below it too', () => {
		const text = ['// Deprecated', 'export const LVAR_A = "L:KLN90B_A";', 'export const LVAR_B = "L:KLN90B_B";'].join('\n');
		expect(() => extractLVars(text)).toThrow(/follows L:KLN90B_A directly/);
	});

	it('accepts the declaration below a deprecated one when a blank line or a comment separates them', () => {
		const text = ['// Deprecated', 'export const LVAR_A = "L:KLN90B_A";', '', 'export const LVAR_B = "L:KLN90B_B";'].join('\n');
		expect(extractLVars(text).map(l => l.deprecated)).toEqual([true, false]);
	});

	it('does not attach a comment block to a declaration a blank line away', () => {
		const text = ['// Deprecated', '', 'export const LVAR_A = "L:KLN90B_A";'].join('\n');
		expect(extractLVars(text).map(l => l.deprecated)).toEqual([false]);
	});

	it('stops at a line in a form it does not know', () => {
		expect(() => extractLVars('export const LVAR_A = "L:KLN90B_A" + "x";')).toThrow(/LVars.ts:1: a line in a form/);
		expect(() => extractLVars('export const LVAR_A = "L:Other_A";')).toThrow(/form this extraction does not know/);
		expect(() => extractLVars('export let LVAR_A = "L:KLN90B_A";')).toThrow(/form this extraction does not know/);
	});

	it('stops at a name or a constant declared twice and at an empty file', () => {
		expect(() => extractLVars('export const LVAR_A = "L:KLN90B_A";\nexport const LVAR_B = "L:KLN90B_A";')).toThrow(/declared twice/);
		expect(() => extractLVars('export const LVAR_A = "L:KLN90B_A";\nexport const LVAR_A = "L:KLN90B_B";')).toThrow(/declared twice/);
		expect(() => extractLVars('// nothing')).toThrow(/no LVars/);
	});
});
