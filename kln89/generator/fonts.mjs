// Writes the four fonts of the KLN 89's display into src/assets/fonts/ with writeFonts of the pinned submodule. The
// unit's font tool reads its glyph tables relative to its working directory, so it runs in a child process from
// kln89/ in the submodule.
import {spawnSync} from 'node:child_process';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {checkVendor, gatherVendorState} from '../../shared/generator/vendorCheck.mjs';

const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPO = path.resolve(SITE, '..');
const submodule = {repo: REPO, path: 'vendor/kln89'};
const UNIT = path.join(REPO, 'vendor', 'kln89', 'kln89');
const FONTS = path.join(SITE, 'src', 'assets', 'fonts');

const problem = checkVendor(gatherVendorState(submodule), submodule);
if (problem !== null) {
	console.error(problem);
	process.exit(1);
}

const script = `import {writeFonts} from ${JSON.stringify(pathToFileURL(path.join(UNIT, 'tools', 'font', 'font.mts')).href)};
writeFonts(${JSON.stringify(FONTS)});`;
const child = spawnSync(process.execPath, [
	// The unit's core has no package type, so Node reparses its .ts files as modules and says so each time
	'--disable-warning=MODULE_TYPELESS_PACKAGE_JSON', '--input-type=module', '--eval', script,
], {cwd: UNIT, stdio: 'inherit'});
if (child.status === 0) console.log(`Wrote the fonts to ${path.relative(REPO, FONTS).split(path.sep).join('/')}`);
process.exit(child.status ?? 1);
