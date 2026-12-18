import path from 'node:path';
import type {ViteUserConfig} from 'vitest/config';
import {glyphsAsText} from '../../vendor/kln89/klncore/tools/glyphsAsText.mjs';
import {SHARED, SITE, UNIT, VENDOR} from './lib/paths.ts';

const IGNORED_SCSS = '\0kln89-ignored-scss';

/**
 * KLN89B.tsx imports KLN89B.scss for rollup. The generator needs no styles, so every .scss import resolves to an empty
 * module (same stub as the unit's vitest.config.mts).
 */
const ignoreScss = {
	name: 'kln89-ignore-scss',
	enforce: 'pre' as const,
	resolveId: (id: string) => id.endsWith('.scss') ? IGNORED_SCSS : null,
	load: (id: string) => id === IGNORED_SCSS ? 'export default "";' : null,
};

// Bare imports from files outside the submodule resolve as if imported from its workspace root, which has the one
// node_modules, so that the screens, the generator and the harness share one copy of vitest, the SDK and happy-dom.
const resolveFromVendor = {
	name: 'resolve-from-vendor', enforce: 'pre' as const,
	async resolveId(this: any, source: string, importer?: string) {
		if (!importer || source.startsWith('.') || source.startsWith('\0') || path.isAbsolute(source)) return null;
		if (path.resolve(importer).startsWith(VENDOR)) return null;
		return this.resolve(source, path.join(VENDOR, 'package.json'), {skipSelf: true});
	},
};

/** The shared core of the submodule, resolved inside its checkout. The same alias as the unit's vitest.config.mts. */
const klncore = (dir: string) => path.join(VENDOR, 'klncore', dir) + path.sep;

// The unit's setup: the fakes of the simulator and of its coui:// loads
const setupFiles = [path.join(UNIT, 'test', 'setup.ts')];
// For the projects that capture screens: the SUA outlines of NAV 4's map reach the recorder of the map elements
const captureSetupFiles = [...setupFiles, path.join(SITE, 'generator', 'setup', 'suaOutline.ts')];

// A plain object instead of defineConfig(): Vitest bundles this file into a temp file under kln89/node_modules, where a
// runtime import of vitest/config does not resolve. The type import above is erased.
const config: ViteUserConfig = {
	root: SITE,
	// The harness and the SDK live in the submodule, and the shared code in shared/, outside the site root
	server: {fs: {allow: [VENDOR, SITE, SHARED]}},
	// The unit's map draws from its glyph table, which is imported as text
	plugins: [ignoreScss, glyphsAsText(), resolveFromVendor],
	resolve: {
		alias: [
			{find: /^@klncore\/testing\//, replacement: klncore('testing')},
			{find: /^@klncore\//, replacement: klncore('src')},
		],
	},
	// Same JSX factory as the submodule's tsconfig.base.json: FSComponent, not React
	oxc: {jsx: {runtime: 'classic', pragma: 'FSComponent.buildComponent', pragmaFrag: 'FSComponent.Fragment'}},
	test: {
		// The instrument logs a lot. Set KLN_TEST_LOG=1 to see console.log/info output; stderr is always shown.
		onConsoleLog: (_log, type) => process.env.KLN_TEST_LOG === '1' || type === 'stderr' ? undefined : false,
		// Vitest's module cache on disk keeps the result of import.meta.glob from an earlier run, so a test that reads
		// the screens would not see a screen generated since. The tests are small; transforming them again is cheap.
		fsModuleCache: false,
		// A page with a <link> to a stylesheet: a disabled CSS load counts as loaded instead of printing a trace
		environmentOptions: {happyDOM: {settings: {handleDisabledFileLoadingAsSuccess: true}}},
		projects: [
			{
				extends: true,
				test: {
					name: 'unit', environment: 'node',
					include: ['generator/test/**/*.test.ts', 'src/lib/**/*.test.ts'],
					exclude: ['generator/test/**/*.capture.test.ts'],
					setupFiles,
				},
			},
			{
				extends: true,
				test: {
					name: 'capture', environment: 'happy-dom', include: ['generator/test/**/*.capture.test.ts'],
					setupFiles: captureSetupFiles, testTimeout: 120_000,
				},
			},
			{
				extends: true,
				test: {
					name: 'screens', environment: 'happy-dom', include: ['screens/**/screen.ts'],
					setupFiles: captureSetupFiles, testTimeout: 300_000,
				},
			},
			{
				extends: true,
				// The tests of the code both sites use (shared/README.md)
				root: SHARED,
				test: {name: 'shared', environment: 'node', include: ['**/*.test.ts'], exclude: ['**/node_modules/**']},
			},
		],
	},
};

export default config;
