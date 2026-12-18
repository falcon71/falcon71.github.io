import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {screenId as screenIdBelow} from '../../../shared/generator/screenId.ts';

export {isScreenId} from '../../../shared/generator/screenId.ts';

/** Absolute path of `kln89/` (the Astro site package). */
export const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
/** Absolute path of the repository. */
export const REPO = path.resolve(SITE, '..');
/** Absolute path of `shared/`, the code both manual sites use. */
export const SHARED = path.join(REPO, 'shared');
/** Absolute path of the kln89 submodule, the root of its npm workspaces with the one `node_modules`. */
export const VENDOR = path.join(REPO, 'vendor', 'kln89');
/** Absolute path of the unit's workspace in the submodule, with its harness, its resources and its sources. */
export const UNIT = path.join(VENDOR, 'kln89');
/** Absolute path of the generated screens and their descriptions. */
export const SCREENS = path.join(SITE, 'screens');

/** The id of the screen in `dir`, its path below `root` (`screens/` by default); see `shared/generator/screenId.ts`. */
export const screenId = (dir: string, root: string = SCREENS): string => screenIdBelow(dir, root);
