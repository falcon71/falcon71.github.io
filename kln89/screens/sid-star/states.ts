// The states that the screens of SID and STAR procedures share.
import {
	ADJUST_COURSE_DELAY, answerMessages, courseDeg, facility, flyAircraft, place, pointFrom, savedFlightplan, showPage, wait,
	type HeadlessUnit, type ScreenDescription,
} from '../../generator/api.ts';
import {apt7, bangr9Waypoints} from '../shared/apt-7-8.ts';

export {PROCEDURES_BOOT} from '../pages/fpl/states.ts';

/**
 * With FPL 0 from KSEA (PROCEDURES_BOOT): loads BANGR9 with the transition ARRIE. KSEA is in FPL 0, so the unit loads at
 * once and shows FPL 0 with the cursor off.
 */
export async function loadBangr9(u: HeadlessUnit): Promise<void> {
	await bangr9Waypoints(u);
	u.panel.ent();
	// The new active leg raises Adj Nav Crs to a while later
	await wait(ADJUST_COURSE_DELAY + 5000);
	await answerMessages(u);
}

/** BANGR9 loaded, FPL 0 with the cursor on its header, one step after the title of the column */
export async function cursorOnSidHeader(u: HeadlessUnit): Promise<void> {
	await loadBangr9(u);
	await showPage(u, 'FPL', 0);
	u.panel.crsr();
	await u.ticks(4);
	u.panel.outer(1);
	await u.ticks(4);
}

/** Selects CHINS5 of KBFI with the transition YKM on APT 7, up to ADD TO FPL 0?, and loads it. Leaves the messages unread */
export async function loadChins5(u: HeadlessUnit): Promise<void> {
	await apt7(u, 'KBFI');
	// The SIDs, then the STARs
	u.panel.inner(1);
	await u.ticks(4);
	u.panel.crsr();
	await u.ticks(4);
	u.panel.ent();
	await u.ticks(8);
	u.panel.outer(2);
	await u.ticks(4);
	u.panel.ent();
	await u.ticks(8);
	u.panel.ent();
	await wait(2000);
}

/** En route to `to`, 20 NM before it on the leg from `from`, with the idents as FPL 0 */
export function enRouteBoot(idents: string[], from: string, to: string): NonNullable<ScreenDescription['boot']> {
	return {
		position: pointFrom(place(to), courseDeg(place(to), place(from)), 20),
		storage: savedFlightplan(0, idents.map(facility)),
	};
}

/** Flies the boot's leg to `to`, answers what the active leg raises, loads CHINS5 and shows the message it leaves */
export async function messageOfChins5(u: HeadlessUnit, position: {lat: number, lon: number}, to: string): Promise<void> {
	flyAircraft({...position, altitudeFt: 11000, groundspeedKt: 120, trackTrue: courseDeg(position, place(to))});
	await wait(ADJUST_COURSE_DELAY + 2000);
	await answerMessages(u);
	await loadChins5(u);
	u.panel.msg();
	await u.ticks();
}
