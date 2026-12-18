import os from 'node:os';
import path from 'node:path';
import {describe, expect, it} from 'vitest';
import {isScreenId, screenId} from '../screenId.ts';

const SCREENS = path.join(os.tmpdir(), 'site', 'screens');

describe('screenId', () => {
	it('is the folder name of a screen directly in the root', () => {
		expect(screenId(path.join(SCREENS, 'nav-1'), SCREENS)).toBe('nav-1');
	});

	it('is the path below the root with slashes for a screen in a package', () => {
		expect(screenId(path.join(SCREENS, 'pages', 'apt', 'apt-1-ksea'), SCREENS)).toBe('pages/apt/apt-1-ksea');
	});

	it('is the folder name of a screen outside the root', () => {
		expect(screenId(path.join(os.tmpdir(), 'kln-screen-x', 'nav-1-smoke'), SCREENS)).toBe('nav-1-smoke');
	});

	it('is the folder name of the root itself', () => {
		expect(screenId(SCREENS, SCREENS)).toBe('screens');
	});
});

describe('isScreenId', () => {
	it('accepts a folder name and a path of folder names of lowercase letters, digits and hyphens', () => {
		expect(isScreenId('nav-1')).toBe(true);
		expect(isScreenId('pages/apt/apt-1-ksea')).toBe(true);
	});

	it('rejects any other folder name, an empty folder and a leading or trailing slash', () => {
		for (const id of ['Not_An_Id', 'pages/Apt/apt-1-ksea', 'pages//nav-1', '/nav-1', 'nav-1/', '', 'pages\\nav-1']) {
			expect(isScreenId(id), id).toBe(false);
		}
	});
});
