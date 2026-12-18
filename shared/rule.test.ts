// The rules of shared/ (README.md): shared code imports nothing from a site or a submodule and names no unit. Read are
// the code and the styles below shared/, comments included; the tests are not, and may use units as example values.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {describe, expect, it} from 'vitest';

const SHARED = path.dirname(fileURLToPath(import.meta.url));
const READ = /\.(ts|mts|mjs|astro|css)$/;

/** The files the rules apply to, as paths relative to shared/ with `/`. */
function sharedFiles(dir = SHARED): string[] {
	return fs.readdirSync(dir, {withFileTypes: true}).flatMap(entry => {
		const full = path.join(dir, entry.name);
		if (entry.isDirectory()) return entry.name === 'node_modules' ? [] : sharedFiles(full);
		return READ.test(entry.name) && !entry.name.endsWith('.test.ts') ? [path.relative(SHARED, full).split(path.sep).join('/')] : [];
	});
}

/** Every line of every file the rules apply to. */
function sharedLines(): {file: string; line: number; text: string}[] {
	return sharedFiles().flatMap(file => fs.readFileSync(path.join(SHARED, file), 'utf8').split(/\r?\n/)
		.map((text, i) => ({file, line: i + 1, text})));
}

// The specifiers of a line: `from '...'`, `import '...'`, `import('...')`, `@import '...'`, `url(...)`
const SPECIFIERS = [
	/\bfrom\s*['"]([^'"]+)['"]/g,
	/(?<!@)\bimport\s*['"]([^'"]+)['"]/g,
	/\bimport\s*\(\s*['"]([^'"]+)['"]/g,
	/@import\s+['"]([^'"]+)['"]/g,
	/\burl\(\s*['"]?([^'")\s]+)/g,
];
const FOREIGN = /(^|\/)(kln90b|kln89|vendor)(\/|$)/;

/** Why the specifier of a file breaks the rule, or null. */
function foreign(file: string, specifier: string): string | null {
	if (FOREIGN.test(specifier)) return 'names a site or a submodule';
	if (specifier.startsWith('.')) {
		const target = path.resolve(SHARED, path.dirname(file), specifier);
		const rel = path.relative(SHARED, target);
		if (rel.startsWith('..') || path.isAbsolute(rel)) return 'leaves shared/';
	}
	return null;
}

const UNIT = /kln ?90b|kln ?89/i;

describe('the shared code', () => {
	it('is found', () => {
		expect(sharedFiles()).toContain('generator/vendorCheck.mjs');
		expect(sharedFiles()).toContain('site/styles/theme.css');
		expect(sharedFiles().includes('rule.test.ts')).toBe(false);
	});

	it('imports nothing from a site or a submodule', () => {
		const offending = sharedLines().flatMap(({file, line, text}) => SPECIFIERS
			.flatMap(re => Array.from(text.matchAll(re), m => m[1]))
			.flatMap(specifier => {
				const why = foreign(file, specifier);
				return why === null ? [] : [`${file}:${line}: "${specifier}" ${why}: ${text.trim()}`];
			}));
		expect(offending).toEqual([]);
	});

	it('names no unit', () => {
		const offending = sharedLines().filter(({text}) => UNIT.test(text)).map(({file, line, text}) => `${file}:${line}: ${text.trim()}`);
		expect(offending).toEqual([]);
	});
});

describe('the check of an import', () => {
	it('refuses a path into a site, a submodule or out of shared/, and lets a package and a path inside pass', () => {
		expect(foreign('generator/run.mjs', '../../kln90b/generator/lib/paths.ts')).toBe('names a site or a submodule');
		expect(foreign('generator/run.mjs', '@x/vendor/y')).toBe('names a site or a submodule');
		expect(foreign('generator/run.mjs', 'kln89/x')).toBe('names a site or a submodule');
		expect(foreign('generator/run.mjs', '../../docs/x.ts')).toBe('leaves shared/');
		expect(foreign('generator/run.mjs', '../site/lib/explanations.ts')).toBeNull();
		expect(foreign('generator/run.mjs', './screensManifest.mjs')).toBeNull();
		expect(foreign('generator/run.mjs', 'node:path')).toBeNull();
	});

	it('finds the specifiers of every form', () => {
		const found = (line: string) => SPECIFIERS.flatMap(re => Array.from(line.matchAll(re), m => m[1]));
		expect(found(`import {a} from '../a.ts';`)).toEqual(['../a.ts']);
		expect(found(`import "./b.css";`)).toEqual(['./b.css']);
		expect(found(`const c = await import('./c.ts');`)).toEqual(['./c.ts']);
		expect(found(`@import "../d.css";`)).toEqual(['../d.css']);
		expect(found(`@import url("../f.css");`)).toEqual(['../f.css']);
		expect(found(`src: url('../e.woff2') format('woff2');`)).toEqual(['../e.woff2']);
	});
});
