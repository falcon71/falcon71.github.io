// Holds the site's page tree (src/data/pageTree.ts), which the page links read, against the unit: the pages of its tree in
// every kind of installation, USR 0 and the pages of the ALT button.
import {expect, it} from 'vitest';
import {buildPageTree} from '../../../vendor/kln89/kln89/src/pages/PageTrees';
import {PAGE_TYPES} from '../../../vendor/kln89/kln89/src/Screen';
import {poweredUnit} from '../../../vendor/kln89/kln89/test/harness/pages';
import {facility, place} from '../lib/navdata.ts';
import {savedFlightplan} from '../../../vendor/kln89/kln89/test/harness/flightplan';
import {showPage} from '../../../vendor/kln89/kln89/test/harness/waypointPages';
import {offKnobTree, pageTree} from '../../src/data/pageTree.ts';

const panelXml = (approval: string, fuel: boolean, airdata: boolean) =>
	`<PlaneHTMLConfig><Instrument><Name>KLN89</Name><Approval>${approval}</Approval><Input>`
	+ `<FuelComputer><IsInterfaced>${fuel}</IsInterfaced></FuelComputer><Airdata><IsInterfaced>${airdata}</IsInterfaced></Airdata>`
	+ '</Input></Instrument></PlaneHTMLConfig>';

/** The pages of the unit's tree by page type, as the slots number themselves in this installation */
async function pagesOfUnit(xml: string): Promise<Map<string, string[]>> {
	const {props} = await poweredUnit({panelXml: xml});
	return new Map(buildPageTree(props).map((slots, i) => [PAGE_TYPES[i], slots.map(slot => {
		const page = new slot(props);
		expect(page.pageType).toBe(PAGE_TYPES[i]);
		return `${page.pageType} ${page.pageNumber}`;
	})]));
}

/** What the site says for the types the tree numbers itself: all but ACT, whose one slot numbers what it shows */
const site = (name: string) => pageTree.find(g => g.name === name)!;
const always = (name: string) => site(name).pages.filter(p => !site(name).optional?.includes(p));

/** The page id in the status column, `NAV 1` */
const idOf = (rows: string[]) => rows[3].slice(0, 6).trim();

it('has the page types of the unit in their order', () => {
	expect(pageTree.map(g => g.name)).toEqual([...PAGE_TYPES]);
});

it('has every page of the unit with all options', async () => {
	const unit = await pagesOfUnit(panelXml('Approach', true, true));
	for (const {name, pages} of pageTree) {
		if (name === 'ACT') continue;
		// USR 0 is no slot of the tree
		expect(pages.filter(p => p !== 'USR 0'), name).toEqual(unit.get(name));
	}
});

it('marks the pages a unit without the options lacks', async () => {
	const unit = await pagesOfUnit(panelXml('EnRoute', false, false));
	for (const {name} of pageTree) {
		if (name !== 'ACT') expect(always(name).filter(p => p !== 'USR 0'), name).toEqual(unit.get(name));
	}
});

it('numbers the air data pages after the last page there is', async () => {
	const unit = await pagesOfUnit(panelXml('Approach', false, true));
	expect(unit.get('OTH')).toEqual([...always('OTH'), 'OTH 7', 'OTH 8']);
});

it('has the pages of ACT for an airport, by the approval', async () => {
	for (const [approval, pages] of [['Approach', site('ACT').pages], ['EnRoute', always('ACT')]] as const) {
		const {unit} = await poweredUnit({
			panelXml: panelXml(approval, false, false), facilities: [facility('KPDX'), facility('KSEA')], position: place('KPDX'),
			storage: savedFlightplan(0, [facility('KPDX'), facility('KSEA')]),
		});
		await showPage(unit, 'ACT', 1);
		// Once around: the inner knob walks the screens of every page and wraps
		const seen = new Set<string>();
		for (let i = 0; i < 40; i++) {
			seen.add(idOf(unit.screen.text()).replace('+', ' '));
			unit.panel.inner(1);
			await unit.ticks();
		}
		expect([...seen], approval).toEqual(pages);
	}
});

it('has USR 0, which shows without a user waypoint', async () => {
	const {unit} = await poweredUnit();
	await showPage(unit, 'USR', 0);
	expect(idOf(unit.screen.text())).toBe('USR 0');
	expect(site('USR').pages).toContain('USR 0');
});

it('has the pages of the ALT button', async () => {
	const {unit} = await poweredUnit();
	const seen: string[] = [];
	unit.panel.alt();
	await unit.ticks();
	// The page id shows with the cursor off
	unit.panel.crsr();
	await unit.ticks();
	for (let i = 0; i < 4; i++) {
		seen.push(idOf(unit.screen.text()));
		unit.panel.inner(1);
		await unit.ticks();
	}
	expect(offKnobTree).toHaveLength(1);
	expect(seen).toEqual([...offKnobTree[0].pages, ...offKnobTree[0].pages]);
});
