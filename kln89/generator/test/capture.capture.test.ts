import {expect, it} from 'vitest';
import {poweredUnit} from '../../../vendor/kln89/kln89/test/harness/pages';
import {captureScreen} from '../lib/capture.ts';

it('captures NAV 1 with its page bar and no map', async () => {
	const {unit} = await poweredUnit();
	const screen = await captureScreen(unit);
	expect(screen.text[3].slice(0, 6)).toBe('NAV 1 ');
	expect(screen.pageBar).toBe(91);
	expect(screen.map).toBeNull();
	expect(screen.mask.flat().filter(look => look === 'b' || look === 'i' || look === 'c')).toEqual([]);
});

it('captures the cursor on NAV 1 as a flashing cursor', async () => {
	const {unit} = await poweredUnit();
	unit.panel.crsr();
	await unit.ticks();
	const screen = await captureScreen(unit);
	// The cursor is on line2 of Nav1Page.tsx, the cyclic field of row 1 in page cells 1 to 15, which are screen cells 8 to
	// 22. A data field keeps its underline lit while its characters go dark, so it reads U, u, U, U over the cycle
	expect(screen.mask.map(row => row.join(''))).toEqual([
		'.......................',
		'........ccccccccccccccc',
		'.......................',
		'.......................',
	]);
});

it('captures the map of NAV 4', async () => {
	const {unit} = await poweredUnit();
	unit.panel.inner(-1);
	await unit.ticks();
	const screen = await captureScreen(unit);
	if (screen.map === null) throw new Error('NAV 4 was captured without its map');
	expect(screen.map.rows).toHaveLength(40);
	expect(screen.map.rows.every(row => row.length === 112)).toBe(true);
	expect(screen.pageBar).toBeNull();
});
