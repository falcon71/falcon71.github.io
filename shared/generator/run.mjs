// Runs a site's generator: checks the submodule, runs the Vitest projects with the Vitest of the submodule from the
// working directory the site gives (a harness may resolve its resources from process.cwd()), and records the commit
// of the submodule in the site's manifest after a run of all screens.
import {spawnSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import {manifestText, parseManifest, planScreensRun} from './screensManifest.mjs';
import {checkVendor, gatherVendorState, vendorCommit} from './vendorCheck.mjs';

/**
 * Runs the generator and exits the process with Vitest's status, or with 1 when a check refuses the run.
 * @param {object} options
 * @param {string} options.site absolute path of the site folder
 * @param {import('./vendorCheck.mjs').Submodule} options.submodule
 * @param {import('./screensManifest.mjs').Manifest} options.manifest
 * @param {string} options.config absolute path of the Vitest config
 * @param {string} options.cwd the working directory of Vitest
 * @param {string[]} options.args the arguments passed on to Vitest
 * @returns {never}
 */
export function runGenerator({site, submodule, manifest, config, cwd, args}) {
	const problem = checkVendor(gatherVendorState(submodule), submodule);
	if (problem !== null) {
		console.error(problem);
		process.exit(1);
	}

	const file = path.join(site, manifest.file);
	const pinned = vendorCommit(submodule);
	const plan = planScreensRun(args, parseManifest(fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null), pinned, manifest);
	if (plan.problem !== null) {
		console.error(plan.problem);
		process.exit(1);
	}

	const child = spawnSync(process.execPath, [
		path.join(submodule.repo, submodule.path, 'node_modules', 'vitest', 'vitest.mjs'),
		'run',
		'--config', config,
		...args,
	], {cwd, stdio: 'inherit'});

	// All screens were generated from the pinned commit, and only a run that succeeded says so
	if (plan.writeManifest && child.status === 0) fs.writeFileSync(file, manifestText(pinned, manifest));

	process.exit(child.status ?? 1);
}
