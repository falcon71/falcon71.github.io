// Two generated screens as files of the tests' own, so that the tests of what the library draws depend on no screen of the manual:
// NAV 1, and NAV 4 with its map, flying from KPDX to KSEA. They were written by the generator and stay as they are; a
// change of the format of screen.txt changes them with it.
import fs from 'node:fs';
import path from 'node:path';
import {loadCaptureFrom} from '../screens';

/** The files of a fixture that exist, keyed as import.meta.glob keys the files of a screen with this id */
function files(id: string, name: string): Record<string, string> {
	const file = path.join(import.meta.dirname, id, name);
	return fs.existsSync(file) ? {[`../../screens/${id}/${name}`]: fs.readFileSync(file, 'utf8')} : {};
}

export const fixtureText = (id: string) => files(id, 'screen.txt');

/** The capture of a fixture and the SVG of its map, read as the site reads a screen */
export const fixture = (id: 'nav-1' | 'nav-4') => loadCaptureFrom(fixtureText(id), files(id, 'map.svg'), id);
