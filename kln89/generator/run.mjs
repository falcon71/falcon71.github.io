// Runs the generator's Vitest projects with the Vitest of the kln89 submodule (its workspace root has the one
// node_modules), from the working directory of the unit's workspace, kln89/ in the submodule.
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {runGenerator} from '../../shared/generator/run.mjs';

const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPO = path.resolve(SITE, '..');

runGenerator({
	site: SITE,
	submodule: {repo: REPO, path: 'vendor/kln89'},
	manifest: {label: 'kln89', file: 'screens/kln89-commit.txt'},
	config: path.join(SITE, 'generator', 'vitest.config.mts'),
	cwd: path.join(REPO, 'vendor', 'kln89', 'kln89'),
	args: process.argv.slice(2),
});
