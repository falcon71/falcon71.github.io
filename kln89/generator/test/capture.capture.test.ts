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

it('captures the cursor on NAV 1 alike from every phase of the blink', async () => {
	const cursor = [
		'.......................',
		'........ccccccccccccccc',
		'.......................',
		'.......................',
	];
	// A unit of its own per phase, so that each capture starts one tick later in the blink than the one before
	for (let phase = 0; phase < 4; phase++) {
		const {unit} = await poweredUnit();
		unit.panel.crsr();
		await unit.ticks(1 + phase);
		const screen = await captureScreen(unit);
		expect(screen.mask.map(row => row.join(''))).toEqual(cursor);
	}
});

it('reads a blink of the unit with a period of four display ticks', async () => {
	const {unit} = await poweredUnit();
	unit.panel.crsr();
	await unit.ticks();
	// Cell 8 of row 1 is the first cell of the cursor (see above): its characters go dark on the dark tick
	const looks: string[] = [];
	for (let tick = 0; tick < 8; tick++) {
		await unit.ticks();
		looks.push(unit.screen.mask()[1][8]);
	}
	const first = looks.indexOf('u');
	expect(first >= 0 && first < 4).toBe(true);
	expect(looks).toEqual(Array.from({length: 8}, (_, tick) => tick % 4 === first ? 'u' : 'U'));
});

it('captures the flashing cursor on the shifted grid of NAV 4', async () => {
	const {unit} = await poweredUnit();
	unit.panel.inner(-1);
	await unit.ticks();
	unit.panel.crsr();
	await unit.ticks();
	const screen = await captureScreen(unit);
	if (screen.map === null) throw new Error('NAV 4 was captured without its map');
	expect(screen.map.mask.map(row => row.join(''))).toEqual([
		'.......................',
		'.......................',
		'.......................',
		'.......cccc............',
	]);
	expect(screen.mask.map(row => row.join(''))).toEqual(Array(4).fill('.......................'));
});

it('captures no map while a full-screen page hides NAV 4', async () => {
	const {unit} = await poweredUnit();
	unit.panel.inner(-1);
	await unit.ticks();
	unit.panel.msg();
	await unit.ticks(2);
	// The message page hides the frame, NAV 4's canvas included, in a .d-none subtree
	expect(document.querySelectorAll('canvas.nav4-map')).toHaveLength(1);
	const screen = await captureScreen(unit);
	expect(screen.text[1]).toBe('     No Message        ');
	expect(screen.map).toBeNull();
});

it('fails when the page changes during the capture', async () => {
	const {unit} = await poweredUnit();
	setTimeout(() => unit.panel.outer(1), 600);
	await expect(captureScreen(unit)).rejects.toThrow('the screen changed during the blink cycle: page bar 91 → 106');
});

it('fails on the start-up animation, whose own timer changes the screen during the cycle, and captures the Power-On page', async () => {
	const {unit} = await poweredUnit();
	unit.panel.power();
	unit.panel.power();
	await unit.advance(5000);
	await expect(captureScreen(unit)).rejects.toThrow(/^the screen changed during the blink cycle: row \d, column \d+ showed the looks /);
	// The Power-On page, from 20.44 s to 24.34 s after the power-on, flashes its row 1 on the display tick
	await unit.advance(15000);
	const screen = await captureScreen(unit);
	expect(screen.text[1]).toBe(' Self-Test in Progress ');
	expect(screen.mask.map(row => row.join(''))).toEqual([
		'.......................',
		'bbbbbbbbbbbbbbbbbbbbbbb',
		'.......................',
		'.......................',
	]);
});
