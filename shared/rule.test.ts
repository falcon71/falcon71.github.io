// The rules of shared/ (README.md) that a test can hold: shared code imports nothing from a site, a submodule or
// outside shared/, and names no unit. Every file below shared/ is either code, which is read line by line, comments
// included, or data, which is not; a file that is neither fails. The import rule binds the tests as well, since they
// run under both sites' toolchains; only the naming rule exempts them, as they may use units as example values. This
// file is not read, because its fixtures break the rules on purpose.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {describe, expect, it} from 'vitest';

const SHARED = path.dirname(fileURLToPath(import.meta.url));
const SELF = 'rule.test.ts';
const CODE = /\.(ts|mts|mjs|js|tsx|jsx|astro|css)$/;
const DATA = /\.(json|md|csv|geojson|txt|cof)$|(^|\/)FAACIFP\d+$/i;
const TEST = /\.test\.ts$/;

/** Every file below shared/, as paths relative to shared/ with `/`. */
function sharedFiles(dir = SHARED): string[] {
	return fs.readdirSync(dir, {withFileTypes: true}).flatMap(entry => {
		const full = path.join(dir, entry.name);
		if (entry.isDirectory()) return entry.name === 'node_modules' ? [] : sharedFiles(full);
		return [path.relative(SHARED, full).split(path.sep).join('/')];
	});
}

// The specifiers of a line: `from '...'`, `import '...'`, `import('...')`, `@import '...'`, `url(...)`
const SPECIFIERS = [
	/\bfrom\s*['"]([^'"]+)['"]/g,
	/(?<!@)\bimport\s*['"]([^'"]+)['"]/g,
	/\bimport\s*\(\s*['"]([^'"]+)['"]/g,
	/@import\s+['"]([^'"]+)['"]/g,
	// Not `url(#id)`, an element of the same page
	/\burl\(\s*['"]?(?!#)([^'")\s]+)/g,
];
const FOREIGN = /(^|\/)(kln90b|kln89|vendor)(\/|$)/;
/** The packages code may import; a test may import Vitest as well. */
const PACKAGES = /^(node:|@astrojs\/starlight\/|astro:|data:)/;
const TEST_PACKAGES = /^vitest$/;

/** Why the specifier of a file breaks the rule, or null. */
function foreign(file: string, specifier: string): string | null {
	if (FOREIGN.test(specifier)) return 'names a site or a submodule';
	if (specifier.startsWith('.')) {
		const target = path.resolve(SHARED, path.dirname(file), specifier);
		const rel = path.relative(SHARED, target);
		return rel.startsWith('..') || path.isAbsolute(rel) ? 'leaves shared/' : null;
	}
	if (PACKAGES.test(specifier) || (TEST.test(file) && TEST_PACKAGES.test(specifier))) return null;
	return 'is neither a relative path nor a package shared code may import';
}

const UNIT = /kln[ -]?90b|kln[ -]?89/i;

/** What breaks the rules in a file of the given path (relative to shared/, with `/`) and text: an empty list if nothing. */
function check(file: string, text: string): string[] {
	if (DATA.test(file)) return [];
	if (!CODE.test(file)) return [`${file}: is neither known code nor known data`];
	return text.split(/\r?\n/).flatMap((line, i) => {
		const where = `${file}:${i + 1}`;
		const imports = SPECIFIERS.flatMap(re => Array.from(line.matchAll(re), m => m[1])).flatMap(specifier => {
			const why = foreign(file, specifier);
			return why === null ? [] : [`${where}: "${specifier}" ${why}: ${line.trim()}`];
		});
		const names = !TEST.test(file) && UNIT.test(line) ? [`${where}: names a unit: ${line.trim()}`] : [];
		return [...imports, ...names];
	});
}

describe('the shared code', () => {
	it('is found, of every kind', () => {
		const files = sharedFiles();
		expect(files).toContain('generator/vendorCheck.mjs');
		expect(files).toContain('generator/mapSvg.ts');
		expect(files).toContain('site/components/Field.astro');
		expect(files).toContain('site/styles/theme.css');
		expect(files).toContain('generator/test/vendorCheck.test.ts');
		expect(files).toContain('navdata/nasr-2026-10-01.json');
		expect(files).toContain(SELF);
	});

	it('keeps the rules', () => {
		const offending = sharedFiles().filter(file => file !== SELF)
			.flatMap(file => check(file, DATA.test(file) ? '' : fs.readFileSync(path.join(SHARED, file), 'utf8')));
		expect(offending).toEqual([]);
	});
});

describe('the check of a file', () => {
	it('takes a reference to an element of the same page for no import, but reads every other url', () => {
		expect(check('site/components/A.astro', "<path marker-end={`url(#${id})`} fill=\"url('#face')\" />")).toEqual([]);
		expect(check('site/styles/a.css', "src: url('../../../vendor/a.ttf#x')")).toHaveLength(1);
		expect(check('site/lib/a.ts', "import x from '#x';")).toHaveLength(1);
	});

	it('finds a unit named in each kind of code, with or without a space or a hyphen', () => {
		expect(check('generator/a.ts', '// the KLN 90B')).toEqual(['generator/a.ts:1: names a unit: // the KLN 90B']);
		expect(check('generator/a.mts', 'x\nconst u = "kln89";')).toEqual(['generator/a.mts:2: names a unit: const u = "kln89";']);
		expect(check('generator/a.mjs', '/* KLN-90B */')).toEqual(['generator/a.mjs:1: names a unit: /* KLN-90B */']);
		expect(check('site/A.astro', '<p>KLN 89</p>')).toEqual(['site/A.astro:1: names a unit: <p>KLN 89</p>']);
		expect(check('site/a.css', '/* kln-89 */')).toEqual(['site/a.css:1: names a unit: /* kln-89 */']);
		expect(check('site/a.js', 'kln90b')).toEqual(['site/a.js:1: names a unit: kln90b']);
		expect(check('site/a.tsx', 'KLN90B')).toEqual(['site/a.tsx:1: names a unit: KLN90B']);
	});

	it('lets a test name a unit but not import from a site or a submodule', () => {
		expect(check('generator/test/a.test.ts', `expect(x).toBe('The kln90b submodule');`)).toEqual([]);
		expect(check('generator/test/a.test.ts', `import {p} from '../../../kln90b/generator/lib/paths.ts';`)).toEqual([
			`generator/test/a.test.ts:1: "../../../kln90b/generator/lib/paths.ts" names a site or a submodule: import {p} from '../../../kln90b/generator/lib/paths.ts';`,
		]);
		expect(check('generator/test/a.test.ts', `import {k} from '../../../vendor/kln89/klncore/src/K.ts';`)).toEqual([
			`generator/test/a.test.ts:1: "../../../vendor/kln89/klncore/src/K.ts" names a site or a submodule: import {k} from '../../../vendor/kln89/klncore/src/K.ts';`,
		]);
		expect(check('generator/test/a.test.ts', `import {describe} from 'vitest';`)).toEqual([]);
	});

	it('refuses an import that leaves shared/, in code and in a style', () => {
		expect(check('generator/a.ts', `import {x} from '../../docs/x.ts';`))
			.toEqual([`generator/a.ts:1: "../../docs/x.ts" leaves shared/: import {x} from '../../docs/x.ts';`]);
		expect(check('site/styles/a.css', `@import "../../../src/styles/colors.css";`))
			.toEqual([`site/styles/a.css:1: "../../../src/styles/colors.css" leaves shared/: @import "../../../src/styles/colors.css";`]);
		expect(check('site/styles/a.css', `src: url('../../../vendor/f.woff2');`))
			.toEqual([`site/styles/a.css:1: "../../../vendor/f.woff2" names a site or a submodule: src: url('../../../vendor/f.woff2');`]);
		expect(check('generator/a.ts', `import {x} from '../site/lib/explanations.ts';`)).toEqual([]);
	});

	it('lets code import only relative paths, node:, Starlight and astro:', () => {
		const text = [
			`import fs from 'node:fs';`,
			`import Footer from '@astrojs/starlight/components/Footer.astro';`,
			`import {getCollection} from 'astro:content';`,
			`import {x} from './x.ts';`,
			`import {Sdk} from '@microsoft/msfs-sdk';`,
			`import {y} from '/src/y.ts';`,
			`import {describe} from 'vitest';`,
		].join('\n');
		expect(check('site/a.ts', text)).toEqual([
			`site/a.ts:5: "@microsoft/msfs-sdk" is neither a relative path nor a package shared code may import: import {Sdk} from '@microsoft/msfs-sdk';`,
			`site/a.ts:6: "/src/y.ts" is neither a relative path nor a package shared code may import: import {y} from '/src/y.ts';`,
			`site/a.ts:7: "vitest" is neither a relative path nor a package shared code may import: import {describe} from 'vitest';`,
		]);
	});

	it('reads no data, and refuses a file that is neither code nor data', () => {
		expect(check('README.md', 'The KLN 90B, from "../kln90b/x"')).toEqual([]);
		expect(check('navdata/a.json', '{"kln89": 1}')).toEqual([]);
		expect(check('navdata/test/fixtures/cifp/FAACIFP18', 'KLN89')).toEqual([]);
		expect(check('site/a.svelte', '')).toEqual(['site/a.svelte: is neither known code nor known data']);
		expect(check('generator/Makefile', '')).toEqual(['generator/Makefile: is neither known code nor known data']);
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
