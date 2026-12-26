import {describe, expect, it} from 'vitest';
// @ts-ignore: plain ES module without declarations
import {createProject} from '../lib/project.mjs';
// @ts-ignore: plain ES module without declarations
import {memorySource} from '../lib/source.mjs';

const project = (files: Record<string, string>) => createProject(memorySource(files), {'@core/': 'core/src/'});
const reached = (files: Record<string, string>) => project(files).reach('unit/src/Main.tsx').map((f: any) => f.fileName);

describe('reach', () => {
	it('follows the imports from the entry point through both source folders and leaves out what nothing imports', () => {
		expect(reached({
			'unit/src/Main.tsx': 'import {A} from "./a/A";\nimport {X} from "@core/X";\nimport {EventBus} from "@microsoft/msfs-sdk";\nimport "./Main.scss";',
			'unit/src/Main.scss': '',
			'unit/src/a/A.ts': 'export * from "../B";',
			'unit/src/B.tsx': 'import {A} from "./a/A";',
			'unit/src/Unused.ts': '',
			'core/src/X.ts': 'import {Y} from "./deep";',
			'core/src/deep/index.ts': '',
			'core/src/Unused.ts': '',
		})).toEqual(['core/src/X.ts', 'core/src/deep/index.ts', 'unit/src/B.tsx', 'unit/src/Main.tsx', 'unit/src/a/A.ts']);
	});

	it('stops at an import that leads nowhere, at another way to load a file and at a file that does not parse', () => {
		expect(() => reached({'unit/src/Main.tsx': '\nimport {A} from "./A";'})).toThrow(/unit\/src\/Main.tsx:2: the import "\.\/A" leads to no file/);
		expect(() => reached({'unit/src/Main.tsx': 'import {A} from "./A.mjs";', 'unit/src/A.mjs': ''})).toThrow(/leads to no file/);
		expect(() => reached({'unit/src/Main.tsx': 'const a = import("./A");', 'unit/src/A.ts': ''})).toThrow(/unit\/src\/Main.tsx:1: import\("\.\/A"\) loads a file/);
		expect(() => reached({'unit/src/Main.tsx': 'const a = require("./A");', 'unit/src/A.ts': ''})).toThrow(/loads a file/);
		expect(() => reached({'unit/src/Main.tsx': 'const a = ;'})).toThrow(/unit\/src\/Main.tsx:1: does not parse/);
		expect(() => reached({})).toThrow(/unit\/src\/Main.tsx does not exist in memory/);
	});
});

describe('value', () => {
	const valueOf = (expression: string, before = '') => {
		const p = project({
			'unit/src/Main.tsx': `import {Fuel as F, LIMIT} from "@core/Fuel";\n${before}\nconst X = ${expression};`,
			'core/src/Fuel.ts': 'export const enum Fuel { GAL = "gal", COUNT }\nexport const LIMIT = 9999;',
		});
		return p.value(p.declaration(p.file('unit/src/Main.tsx'), 'X'));
	};

	it('reads literals, constants and the members of an imported enum', () => {
		expect(valueOf('"a"')).toEqual({type: 'string', text: 'a'});
		expect(valueOf('-3')).toEqual({type: 'number', text: '-3'});
		expect(valueOf('false')).toEqual({type: 'boolean', text: 'false'});
		expect(valueOf('LIMIT')).toEqual({type: 'number', text: '9999'});
		expect(valueOf('F.GAL')).toEqual({type: 'string', text: 'gal'});
	});

	it('stops at anything else', () => {
		expect(() => valueOf('F.COUNT')).toThrow(/core\/src\/Fuel.ts:1: the enum member F.COUNT has no literal value/);
		expect(() => valueOf('F.NONE')).toThrow(/unit\/src\/Main.tsx:3: the value F.NONE is in a form/);
		expect(() => valueOf('Y', 'let Y = 3;')).toThrow(/the value Y is in a form/);
		expect(() => valueOf('LIMIT + 1')).toThrow(/the value LIMIT \+ 1 is in a form/);
	});
});

describe('hold', () => {
	const hold = (body: string, name = 'take', hash = 'c9ad7f291a98') =>
		project({'unit/src/Main.tsx': `class A {\n/** a comment */ take(x: number) { ${body} } }`}).hold('unit/src/Main.tsx', 'A', name, hash);

	it('lets the same code pass, whatever its comments and white space', () => {
		expect(hold('return x > 0 ? x : 0;')).toBeUndefined();
		expect(hold('// another\n\n   return x>0 ?\n x : 0;')).toBeUndefined();
	});

	it('stops at any other code and at a method that is gone', () => {
		expect(() => hold('return x >= 0 ? x : 0;')).toThrow(/unit\/src\/Main.tsx:2: take has changed.* in place of c9ad7f291a98/);
		expect(() => hold('return x > 0 ? x : 0;', 'gone')).toThrow(/unit\/src\/Main.tsx: no method A.gone found/);
	});
});
