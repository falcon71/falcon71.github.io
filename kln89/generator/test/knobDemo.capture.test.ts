// Holds the knob demo of the site (src/lib/knobDemo.ts, shared/site/lib/knobDemo.ts) against the unit: the same turns of
// the knobs select the same pages.
import {beforeEach, expect, it} from 'vitest';
import {initialState, statusName, turn, type Knob, type KnobState} from '../../../shared/site/lib/knobDemo.ts';
import {savedFlightplan} from '../../../vendor/kln89/kln89/test/harness/flightplan';
import {poweredUnit} from '../../../vendor/kln89/kln89/test/harness/pages';
import {showPage} from '../../../vendor/kln89/kln89/test/harness/waypointPages';
import {demoTree, START} from '../../src/lib/knobDemo.ts';
import {facility, place} from '../lib/navdata.ts';

type Unit = Awaited<ReturnType<typeof poweredUnit>>['unit'];
let unit: Unit;
let demo: KnobState;

/** The page name in the status column, `NAV 1`; the demo does not show the `+` of a page with more than one screen */
const pageOfUnit = () => unit.screen.text()[3].slice(0, 6).trim().replace('+', ' ');

/** Turns the knob of the unit and that of the demo one step at a time, and compares the page after each */
async function turnBoth(knob: Knob, dir: 1 | -1, steps = 1): Promise<string> {
	for (let i = 0; i < steps; i++) {
		unit.panel[knob](dir);
		await unit.ticks();
		demo = turn(demo, demoTree, knob, dir);
		expect(statusName(demo, demoTree)).toBe(pageOfUnit());
	}
	return pageOfUnit();
}

beforeEach(async () => {
	({unit} = await poweredUnit({
		facilities: [facility('KPDX'), facility('KSEA')], position: place('KPDX'),
		storage: savedFlightplan(0, [facility('KPDX'), facility('KSEA')]),
	}));
	// Until the calculations have run, no waypoint is active and ACT has no pages
	await unit.ticks(12);
	await showPage(unit, 'NAV', 1);
	demo = initialState(demoTree, START);
});

it('starts on the page the unit was set to', () => {
	expect(pageOfUnit()).toBe('NAV 1');
	expect(statusName(demo, demoTree)).toBe('NAV 1');
});

it('brings NAV back with the page last used in it', async () => {
	expect(await turnBoth('inner', 1, 2)).toBe('NAV 3');
	expect(await turnBoth('outer', 1)).toMatch(/^FPL/);
	expect(await turnBoth('outer', -1)).toBe('NAV 3');
});

it('brings ACT back on its first page', async () => {
	expect(await turnBoth('outer', -1)).toBe('ACT 1');
	expect(await turnBoth('inner', 1, 2)).toBe('ACT 3');
	expect(await turnBoth('outer', 1)).toBe('NAV 1');
	expect(await turnBoth('outer', -1)).toBe('ACT 1');
});

// By the page types: the unit has no user waypoint here, so its USR page is USR 0, which the demo leaves out
it('walks the same page types once around', async () => {
	const typesOfUnit: string[] = [], typesOfDemo: string[] = [];
	for (let i = 0; i < demoTree.length; i++) {
		unit.panel.outer(1);
		await unit.ticks();
		demo = turn(demo, demoTree, 'outer', 1);
		typesOfUnit.push(pageOfUnit().slice(0, 3));
		typesOfDemo.push(demoTree[demo.type].name);
	}
	expect(typesOfUnit).toEqual(['FPL', 'CAL', 'SET', 'OTH', 'APT', 'VOR', 'NDB', 'INT', 'USR', 'ACT', 'NAV']);
	expect(typesOfDemo).toEqual(typesOfUnit);
	expect(pageOfUnit()).toBe('NAV 1');
});
