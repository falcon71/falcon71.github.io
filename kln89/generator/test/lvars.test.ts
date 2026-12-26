import {describe, expect, it} from 'vitest';
// @ts-ignore: plain ES module without declarations
import {extractLVars} from '../lib/lvars.mjs';
// @ts-ignore: plain ES module without declarations
import {createProject} from '../lib/project.mjs';
// @ts-ignore: plain ES module without declarations
import {memorySource} from '../lib/source.mjs';

const extract = (text: string) => extractLVars(createProject(memorySource({'u/LVars.ts': text})),
	{file: 'u/LVars.ts', function: 'lvarNames', defaultPrefix: 'DEFAULT_LVAR_PREFIX'});

const source = (members: string, {prefix = '"KLN90B_"'} = {}) => `/** \`L:KLN90B_*\` */
export const DEFAULT_LVAR_PREFIX = ${prefix};
export function lvarNames(prefix: string) {
    return {
${members}
    } as const;
}
export const DEFAULT_LVARS: LVarNames = lvarNames(DEFAULT_LVAR_PREFIX);`;

describe('extractLVars', () => {
	it('reads member, name under the default prefix and the deprecated mark in file order', () => {
		expect(extract(source(`
        /** Bool, the position of the knob. Nothing here is deprecatedish */
        POWER: \`L:\${prefix}Power\`,

        /**
         * Deprecated: use another one
         */
        OLD: \`L:\${prefix}Old\`,
        NEXT: \`L:\${prefix}Next\`,
        TRAILING: \`L:\${prefix}Trailing_2\`, // deprecated
        // COMMENTED: \`L:\${prefix}Commented\`,
        LAST: \`L:\${prefix}Last\`,`))).toEqual([
			{constant: 'POWER', name: 'L:KLN90B_Power', deprecated: false},
			{constant: 'OLD', name: 'L:KLN90B_Old', deprecated: true},
			{constant: 'NEXT', name: 'L:KLN90B_Next', deprecated: false},
			{constant: 'TRAILING', name: 'L:KLN90B_Trailing_2', deprecated: true},
			{constant: 'LAST', name: 'L:KLN90B_Last', deprecated: false},
		]);
	});

	it('takes the default prefix from the constant', () => {
		expect(extract(source('A: `L:${prefix}A`,', {prefix: '"KLN89_"'})).map((l: any) => l.name)).toEqual(['L:KLN89_A']);
		expect(() => extract(source('A: `L:${prefix}A`,', {prefix: 'other()'}))).toThrow(/DEFAULT_LVAR_PREFIX.* is no string constant/);
	});

	it('stops at a member in a form it does not know, with file and line', () => {
		for (const member of ['A: "L:KLN90B_A",', 'A: `L:${other}A`,', 'A: `L:${prefix}A${b}`,', 'A: `${prefix}A`,', 'A: `L:${prefix}A B`,',
			'...more,', 'A,', '["A"]: `L:${prefix}A`,', 'get A() { return `L:${prefix}A`; },']) {
			expect(() => extract(source(`OK: \`L:\${prefix}Ok\`,\n${member}`)), member).toThrow(/u\/LVars.ts:6: .* is in a form this extraction does not know/);
		}
	});

	it('stops at a function in a form it does not know', () => {
		expect(() => extract('export const DEFAULT_LVAR_PREFIX = "X_";')).toThrow(/no function lvarNames/);
		expect(() => extract('export const DEFAULT_LVAR_PREFIX = "X_";\nexport function lvarNames(prefix: string) { const a = {A: `L:${prefix}A`}; return a; }'))
			.toThrow(/u\/LVars.ts:2: .*form this extraction does not know/);
		expect(() => extract('export const DEFAULT_LVAR_PREFIX = "X_";\nexport function lvarNames(prefix: string) { return build(prefix); }'))
			.toThrow(/u\/LVars.ts:2: .*form this extraction does not know/);
	});

	it('stops at a function that takes no prefix', () => {
		expect(() => extract('export const DEFAULT_LVAR_PREFIX = "X_";\nexport function lvarNames() { return {A: `L:${prefix}A`}; }')).toThrow(/u\/LVars.ts:2: A: .*form this extraction does not know/);
	});

	it('stops at a name or a member declared twice and at an empty list', () => {
		expect(() => extract(source('A: `L:${prefix}A`,\nB: `L:${prefix}A`,'))).toThrow(/B \(L:KLN90B_A\) is declared twice/);
		expect(() => extract(source('A: `L:${prefix}A`,\nA: `L:${prefix}B`,'))).toThrow(/A \(L:KLN90B_B\) is declared twice/);
		expect(() => extract(source(''))).toThrow(/no LVars found/);
	});
});
