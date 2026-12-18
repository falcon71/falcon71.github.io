import {describe, expect, it} from 'vitest';
// @ts-ignore: plain ES module without declarations
import {checkVendor} from '../vendorCheck.mjs';

const KLN90B = {repo: '/r', path: 'vendor/kln90b'};
const ok = {exists: true, nodeModules: true, statusLine: ' 3d371f3 vendor/kln90b (heads/main)', porcelain: ''};

describe('checkVendor', () => {
	it('accepts a clean submodule at its pin', () => expect(checkVendor(ok, KLN90B)).toBeNull());
	it('asks for the submodule', () => expect(checkVendor({...ok, exists: false}, KLN90B)).toContain('git submodule update --init'));
	it('asks for its dependencies', () => expect(checkVendor({...ok, nodeModules: false}, KLN90B)).toContain('npm ci --prefix vendor/kln90b'));
	const offPin = 'The submodule is not at the commit this repository pins. Run: git submodule update vendor/kln90b';
	it('refuses a submodule off its pin', () => expect(checkVendor({...ok, statusLine: '+9f0c1d2 vendor/kln90b'}, KLN90B)).toBe(offPin));
	it('refuses a submodule that is not initialized', () => expect(checkVendor({...ok, statusLine: '-9f0c1d2 vendor/kln90b'}, KLN90B)).toBe(offPin));
	it('refuses a submodule with a merge conflict', () => expect(checkVendor({...ok, statusLine: 'U9f0c1d2 vendor/kln90b'}, KLN90B)).toBe(offPin));
	it('refuses local changes', () => expect(checkVendor({...ok, porcelain: ' M kln90b/Gps.ts'}, KLN90B)).toContain('local changes'));

	it('keeps the texts of the KLN 90B', () => {
		expect(checkVendor({...ok, exists: false}, KLN90B)).toBe('The kln90b submodule is not checked out. Run: git submodule update --init vendor/kln90b');
		expect(checkVendor({...ok, nodeModules: false}, KLN90B)).toBe('The submodule has no dependencies installed. Run: npm ci --prefix vendor/kln90b');
		expect(checkVendor({...ok, statusLine: '+9f0c1d2 vendor/kln90b'}, KLN90B))
			.toBe('The submodule is not at the commit this repository pins. Run: git submodule update vendor/kln90b');
		expect(checkVendor({...ok, porcelain: ' M kln90b/Gps.ts'}, KLN90B))
			.toBe('The submodule has local changes, which would make the screens depend on them. Discard them in vendor/kln90b.');
	});

	const fine = {exists: true, nodeModules: true, statusLine: ' abc vendor/kln89 (x)', porcelain: ''};
	it('names the submodule it was given', () => {
		const kln89 = {repo: '/r', path: 'vendor/kln89'};
		expect(checkVendor({...fine, nodeModules: false}, kln89)).toBe('The submodule has no dependencies installed. Run: npm ci --prefix vendor/kln89');
		expect(checkVendor({...fine, statusLine: '+abc vendor/kln89 (x)'}, kln89))
			.toBe('The submodule is not at the commit this repository pins. Run: git submodule update vendor/kln89');
		expect(checkVendor(fine, kln89)).toBeNull();
		expect(checkVendor({...fine, exists: false}, kln89)).toBe('The kln89 submodule is not checked out. Run: git submodule update --init vendor/kln89');
		expect(checkVendor({...fine, porcelain: ' M x.ts'}, kln89))
			.toBe('The submodule has local changes, which would make the screens depend on them. Discard them in vendor/kln89.');
	});
});
