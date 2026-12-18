// The generated screens (screens/<id>/screen.txt and map.svg), read at build time. The id is the path of the screen's
// folder below screens/, packages included ("hello/nav-1"). The files come through import.meta.glob, which works in the
// Astro build and under Vitest alike.
import {explanationMismatch, fieldIdsOf} from '../../../shared/site/lib/explanations.ts';
import {parseScreenFile, type ScreenCapture} from './screenFile';

const screenFiles = import.meta.glob<string>('../../screens/**/screen.txt', {query: '?raw', import: 'default', eager: true});
const mapFiles = import.meta.glob<string>('../../screens/**/map.svg', {query: '?raw', import: 'default', eager: true});

const PREFIX = '../../screens/';

/** The id of the screen whose folder holds the file of a glob key: `../../screens/hello/nav-1/screen.txt` is `hello/nav-1`. */
export const screenIdOfFile = (key: string): string => key.slice(PREFIX.length, key.lastIndexOf('/'));

/** The first screen that lies inside another one, as `[outer, inner]`, or `null` when no screen folder holds a screen. */
export function nestedScreen(ids: Iterable<string>): [outer: string, inner: string] | null {
	const all = [...ids];
	for (const outer of all) {
		const inner = all.find(id => id.startsWith(`${outer}/`));
		if (inner !== undefined) return [outer, inner];
	}
	return null;
}

const nested = nestedScreen(Object.keys(screenFiles).map(screenIdOfFile));
if (nested !== null) {
	throw new Error(`screen ${nested[1]} lies inside screen ${nested[0]}; a screen folder holds no other screen, move it into a package`);
}

const fileOf = (files: Record<string, string>, id: string, name: string): string | undefined =>
	files[`${PREFIX}${id}/${name}`];

/**
 * The capture of a screen and, on a screen with a map, the SVG of the map.
 * @throws Error when the screen was never generated, or has a map whose file is missing
 */
export function loadCapture(id: string): {capture: ScreenCapture; map?: string} {
	const text = fileOf(screenFiles, id, 'screen.txt');
	if (text === undefined) throw new Error(`no generated screen "${id}"; run npm run screens -- ${id}`);
	let capture: ScreenCapture;
	try {
		capture = parseScreenFile(text);
	} catch (e) {
		throw new Error(`screen ${id}: ${(e as Error).message}; run npm run screens -- ${id}`, {cause: e});
	}
	if (capture.map === null) return {capture};
	const map = fileOf(mapFiles, id, 'map.svg');
	if (map === undefined) throw new Error(`screen ${id}: map.svg is missing; run npm run screens -- ${id}`);
	return {capture, map};
}

/**
 * Checks that the explanations of a screen (the text of its fields.mdx) and its text and map fields agree, with the
 * same rule the generator applies.
 * @throws Error naming the screen, the difference and the command that regenerates the screen
 */
export function checkExplanations(id: string, capture: ScreenCapture, mdx: string): void {
	const mismatch = explanationMismatch([...capture.fields.keys(), ...capture.mapFields], fieldIdsOf(mdx));
	if (mismatch !== null) {
		throw new Error(`screen ${id}: ${mismatch}; fix screens/${id}/fields.mdx or screen.ts, then run npm run screens -- ${id}`);
	}
}

/** The text and map fields of a screen that have an explanation in its fields.mdx: the fields the site makes interactive. */
export function documentedFields(capture: ScreenCapture, mdx: string): Set<string> {
	const explained = new Set(fieldIdsOf(mdx));
	return new Set([...capture.fields.keys(), ...capture.mapFields].filter(id => explained.has(id)));
}
