import fs from 'node:fs';
import path from 'node:path';
import {describe, expect, it} from 'vitest';
import {REPO, SCREENS, SHARED, SITE, screenId, VENDOR} from '../lib/paths.ts';

describe('the paths of the site', () => {
	it('are the folders of this repository', () => {
		expect(path.join(REPO, 'kln90b')).toBe(SITE);
		expect(path.join(REPO, 'shared')).toBe(SHARED);
		expect(path.join(REPO, 'vendor', 'kln90b')).toBe(VENDOR);
		expect(fs.existsSync(path.join(SHARED, 'README.md'))).toBe(true);
	});
});

describe('screenId', () => {
	it('is the path below screens/ when no root is given', () => {
		expect(screenId(path.join(SCREENS, 'pages', 'apt', 'apt-1-ksea'))).toBe('pages/apt/apt-1-ksea');
	});
});
