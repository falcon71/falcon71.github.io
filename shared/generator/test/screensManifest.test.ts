import {describe, expect, it} from 'vitest';
// @ts-ignore: plain ES module without declarations
import {manifestText, parseManifest, planScreensRun} from '../screensManifest.mjs';

const PINNED = 'd9370b0143af6463cadf0b52076e1e76f7310fbe';
const OLD = '3d371f34a68144c80f8e7035490d8f0391b0eb45';
const SCREENS = ['--project', 'screens'];
const KLN90B = {label: 'kln90b', file: 'screens/kln90b-commit.txt'};

/** planScreensRun for the KLN 90B */
const plan = (args: string[], recorded: string | null, pinned: string) => planScreensRun(args, recorded, pinned, KLN90B);

describe('manifest file', () => {
	it('is a comment line and the commit', () => {
		const lines = manifestText(PINNED, KLN90B).split('\n');
		expect(lines).toHaveLength(3);
		expect(lines[0]).toMatch(/^# .*npm run screens/);
		expect(lines.slice(1)).toEqual([PINNED, '']);
	});

	it('round-trips', () => expect(parseManifest(manifestText(OLD, KLN90B))).toBe(OLD));
	it('reads the commit of a file with CRLF line ends', () => expect(parseManifest(`# note\r\n${OLD}\r\n`)).toBe(OLD));
	it('has no commit when the file is missing, empty or not a commit', () => {
		expect(parseManifest(null)).toBeNull();
		expect(parseManifest('')).toBeNull();
		expect(parseManifest('# only a comment\n')).toBeNull();
		expect(parseManifest(`# note\n${OLD.slice(1)}\n`)).toBeNull();
		expect(parseManifest(`# note\n${OLD}\nmore\n`)).toBeNull();
	});
});

describe('planScreensRun', () => {
	it('lets the unit and capture projects run, whatever the manifest says', () => {
		const args = ['--project', 'unit', '--project', 'capture'];
		expect(plan(args, null, PINNED)).toEqual({problem: null, writeManifest: false});
		expect(plan([...args, 'generator/test/fixtures'], OLD, PINNED)).toEqual({problem: null, writeManifest: false});
	});

	it('writes the manifest after a run of all screens, whatever it said before', () => {
		for (const recorded of [null, OLD, PINNED]) {
			expect(plan(SCREENS, recorded, PINNED)).toEqual({problem: null, writeManifest: true});
		}
	});

	it('lets a filtered run proceed when the manifest is the pinned commit, and does not write it', () => {
		expect(plan([...SCREENS, 'screens/pages/nav/nav-1'], PINNED, PINNED)).toEqual({problem: null, writeManifest: false});
	});

	it('refuses a filtered run when the manifest is missing, naming the pin and saying to run all screens', () => {
		const {problem, writeManifest} = plan([...SCREENS, 'screens/pages/nav/nav-1'], null, PINNED);
		expect(writeManifest).toBe(false);
		expect(problem).toContain(PINNED);
		expect(problem).toContain('npm run screens');
		expect(problem).toContain('without filters');
	});

	it('refuses a filtered run when the manifest differs, naming both commits', () => {
		const {problem, writeManifest} = plan([...SCREENS, 'screens/pages/nav/nav-1'], OLD, PINNED);
		expect(writeManifest).toBe(false);
		expect(problem).toContain(OLD);
		expect(problem).toContain(PINNED);
		expect(problem).toContain('without filters');
	});

	it('takes every argument beyond --project screens for a filter, a test name pattern as well', () => {
		for (const extra of [['-t', 'nav'], ['screens/pages/nav/nav-1'], ['--reporter', 'verbose']]) {
			expect(plan([...SCREENS, ...extra], OLD, PINNED).problem, extra.join(' ')).toContain('without filters');
		}
	});

	it('finds the screens project wherever --project is', () => {
		expect(plan(['screens/pages/nav/nav-1', '--project', 'screens'], OLD, PINNED).problem).toContain('without filters');
		expect(plan(['--project', 'unit', '--project', 'screens'], OLD, PINNED).writeManifest).toBe(true);
	});
});

describe('the manifest of a site', () => {
	const C = 'a'.repeat(40), D = 'b'.repeat(40);

	it('keeps the text of the KLN 90B manifest', () => {
		expect(manifestText(C, {label: 'kln90b', file: 'screens/kln90b-commit.txt'}))
			.toBe(`# Written by "npm run screens": the kln90b commit all screens in this folder were generated from.\n${C}\n`);
	});

	it('keeps the texts of the KLN 90B refusals', () => {
		const args = ['--project', 'screens', 'screens/pages/nav/nav-1'];
		const tail = 'A run with filters would leave the other screens at the old commit. Run `npm run screens` without filters first.';
		expect(plan(args, C, D).problem).toBe(`The screens were generated from kln90b ${C}, but the submodule is at ${D}. ${tail}`);
		expect(plan(args, null, D).problem)
			.toBe(`The screens were generated from kln90b (no commit recorded in screens/kln90b-commit.txt), but the submodule is at ${D}. ${tail}`);
	});

	it('refuses a filtered run over another commit and names the manifest of its site', () => {
		const kln89 = {label: 'kln89', file: 'screens/kln89-commit.txt'};
		const args = ['--project', 'screens', 'screens/hello/nav-1'];
		const stale = planScreensRun(args, C, D, kln89);
		expect(stale.writeManifest).toBe(false);
		expect(stale.problem).toContain(`The screens were generated from kln89 ${C}, but the submodule is at ${D}.`);
		const missing = planScreensRun(args, null, D, kln89);
		expect(missing.problem).toContain('(no commit recorded in screens/kln89-commit.txt)');
		expect(missing.problem?.includes('kln90b')).toBe(false);
		expect(planScreensRun(args, D, D, kln89)).toEqual({problem: null, writeManifest: false});
		expect(planScreensRun(['--project', 'screens'], C, D, kln89)).toEqual({problem: null, writeManifest: true});
	});

	it('names the unit of its site in the comment of the manifest', () => {
		expect(manifestText(C, {label: 'kln89', file: 'screens/kln89-commit.txt'}).split('\n')[0])
			.toBe('# Written by "npm run screens": the kln89 commit all screens in this folder were generated from.');
	});
});
