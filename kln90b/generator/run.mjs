// Runs the generator's Vitest projects with the Vitest of the kln90b submodule, from the submodule's working directory
// (the harness resolves resources/ from process.cwd()).
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {runGenerator} from '../../shared/generator/run.mjs';

const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPO = path.resolve(SITE, '..');

runGenerator({
	site: SITE,
	submodule: {repo: REPO, path: 'vendor/kln90b'},
	manifest: {label: 'kln90b', file: 'screens/kln90b-commit.txt'},
	config: path.join(SITE, 'generator', 'vitest.config.mts'),
	cwd: path.join(REPO, 'vendor', 'kln90b'),
	args: process.argv.slice(2),
});
