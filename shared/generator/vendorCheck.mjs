// The checks that the submodule of a site can run its generator. The site gives its submodule as
// `{repo, path}`: `repo` the absolute path of the repository, `path` the submodule's path in it with `/`.
import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

/**
 * @typedef {object} Submodule
 * @property {string} repo absolute path of the repository
 * @property {string} path path of the submodule in the repository, with `/`
 */

/**
 * @typedef {object} VendorState
 * @property {boolean} exists the submodule's package.json exists
 * @property {boolean} nodeModules the submodule's node_modules/vitest exists
 * @property {string} statusLine output of `git submodule status <path>`
 * @property {string} porcelain output of `git -C <path> status --porcelain`
 */

/**
 * Judges whether the submodule can run the generator.
 * @param {VendorState} state
 * @param {Submodule} submodule
 * @returns {string | null} null when everything is fine, otherwise what the user has to do
 */
export function checkVendor(state, submodule) {
	if (!state.exists) {
		return `The ${path.posix.basename(submodule.path)} submodule is not checked out. Run: git submodule update --init ${submodule.path}`;
	}
	if (!state.nodeModules) {
		return `The submodule has no dependencies installed. Run: npm ci --prefix ${submodule.path}`;
	}
	// git submodule status prefixes the line with "+" when the checkout differs from the recorded pin, "-" when it is
	// not initialized and "U" on a merge conflict
	if (/^[+\-U]/.test(state.statusLine)) {
		return `The submodule is not at the commit this repository pins. Run: git submodule update ${submodule.path}`;
	}
	if (state.porcelain.trim() !== '') {
		return `The submodule has local changes, which would make the screens depend on them. Discard them in ${submodule.path}.`;
	}
	return null;
}

/**
 * Gathers the state of the submodule from the file system and git.
 * @param {Submodule} submodule
 * @returns {VendorState}
 */
export function gatherVendorState(submodule) {
	const git = (...args) => execFileSync('git', args, {cwd: submodule.repo, encoding: 'utf8'});
	const dir = path.join(submodule.repo, submodule.path);
	const exists = fs.existsSync(path.join(dir, 'package.json'));
	return {
		exists,
		nodeModules: fs.existsSync(path.join(dir, 'node_modules', 'vitest')),
		statusLine: exists ? git('submodule', 'status', submodule.path) : '',
		porcelain: exists ? git('-C', submodule.path, 'status', '--porcelain') : '',
	};
}

/**
 * The 40-character commit the submodule is checked out at.
 * @param {Submodule} submodule
 * @returns {string}
 */
export function vendorCommit(submodule) {
	return execFileSync('git', ['-C', path.join(submodule.repo, submodule.path), 'rev-parse', 'HEAD'], {cwd: submodule.repo, encoding: 'utf8'}).trim();
}
