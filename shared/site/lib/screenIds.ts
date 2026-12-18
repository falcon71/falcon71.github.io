// The ids of a site's generated screens, read from the keys of its import.meta.glob of the screen folders. No imports.

/**
 * The id of the screen whose folder holds the file of a glob key: with the prefix `../../screens/`, the key
 * `../../screens/pages/nav/nav-1/screen.txt` is `pages/nav/nav-1`.
 * @param prefix the part of every key before the screens' ids, ending in `/`
 */
export const screenIdOfFile = (key: string, prefix: string): string => key.slice(prefix.length, key.lastIndexOf('/'));

/** The first screen that lies inside another one, as `[outer, inner]`, or `null` when no screen folder holds a screen. */
export function nestedScreen(ids: Iterable<string>): [outer: string, inner: string] | null {
	const all = [...ids];
	for (const outer of all) {
		const inner = all.find(id => id.startsWith(`${outer}/`));
		if (inner !== undefined) return [outer, inner];
	}
	return null;
}
