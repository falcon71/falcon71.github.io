import path from 'node:path';

/** A screen id: folder names of lowercase letters, digits and hyphens, joined by `/`. */
const SCREEN_ID = /^[a-z0-9-]+(\/[a-z0-9-]+)*$/;

/** Whether `id` is a valid screen id, every folder of its path of lowercase letters, digits and hyphens. */
export const isScreenId = (id: string): boolean => SCREEN_ID.test(id);

/**
 * The id of the screen in `dir`: its path below `root` with `/`, packages included (`pages/apt/apt-1-ksea`). A folder
 * outside `root` is named by its basename.
 */
export function screenId(dir: string, root: string): string {
	const rel = path.relative(root, dir);
	if (rel === '' || rel.startsWith('..') || path.isAbsolute(rel)) return path.basename(dir);
	return rel.split(path.sep).join('/');
}
