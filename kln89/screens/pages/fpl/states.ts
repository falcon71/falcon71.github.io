// The states that the screens of the FPL pages share. FPL 0 is the stored flight plan from KPDX over KOLM to KSEA, flown
// 20 NM out of KPDX on the first leg at 120 kt; FPL 1 holds the same route, FPL 12 a longer one and FPL 2 is empty.
import {
	ADJUST_COURSE_DELAY, answerMessages, courseDeg, facility, flyAircraft, place, pointFrom, savedFlightplan, showPage,
	wait, type HeadlessUnit, type ScreenDescription,
} from '../../../generator/api.ts';
import {apt7, apt8, bangr9Waypoints} from '../../shared/apt-7-8.ts';

const KPDX = place('KPDX');
const KOLM = place('KOLM');
/** 20 NM out of KPDX on the first leg */
const POSITION = pointFrom(KPDX, courseDeg(KPDX, KOLM), 20);

export const ROUTE = ['KPDX', 'KOLM', 'KSEA'];
export const LONG_ROUTE = ['KPDX', 'KHIO', 'KSLE', 'KCVO', 'KEUG', 'KOLM', 'KTIW', 'KSEA'];

export const BOOT: NonNullable<ScreenDescription['boot']> = {
	position: POSITION,
	storage: {
		...savedFlightplan(0, ROUTE.map(facility)),
		...savedFlightplan(1, ROUTE.map(facility)),
		...savedFlightplan(12, LONG_ROUTE.map(facility)),
	},
};

/** Flies the first leg long enough for the unit to raise what the active plan raises, and answers it as a pilot does */
export async function fly(u: HeadlessUnit): Promise<void> {
	flyAircraft({...POSITION, altitudeFt: 5500, groundspeedKt: 120, trackTrue: courseDeg(POSITION, KOLM)});
	await wait(ADJUST_COURSE_DELAY + 2000);
	await answerMessages(u);
}

/** Flies and shows the FPL page of the number */
export async function flyAndShow(u: HeadlessUnit, fpl: number): Promise<void> {
	await fly(u);
	await showPage(u, 'FPL', fpl);
}

/**
 * Flies, shows FPL 0 and sets its column: the cursor comes on the title, where each CLR steps to the next choice, and
 * goes off again
 */
export async function flyWithColumn(u: HeadlessUnit, clears: number): Promise<void> {
	await flyAndShow(u, 0);
	u.panel.crsr();
	await u.ticks();
	for (let i = 0; i < clears; i++) {
		u.panel.clr();
		await u.ticks();
	}
	u.panel.crsr();
	await u.ticks(4);
}

/** The unit on the ground at KPDX with no flight plan at all */
export const EMPTY_BOOT: NonNullable<ScreenDescription['boot']> = {position: KPDX};

/** FPL 0 with the longer route, the aircraft 3 NM out of KPDX on the first leg */
const LONG_POSITION = pointFrom(KPDX, courseDeg(KPDX, place('KHIO')), 3);

export const LONG_BOOT: NonNullable<ScreenDescription['boot']> = {
	position: LONG_POSITION,
	storage: savedFlightplan(0, LONG_ROUTE.map(facility)),
};

export async function flyLong(u: HeadlessUnit): Promise<void> {
	flyAircraft({...LONG_POSITION, altitudeFt: 5500, groundspeedKt: 120, trackTrue: courseDeg(LONG_POSITION, place('KHIO'))});
	await wait(ADJUST_COURSE_DELAY + 2000);
	await answerMessages(u);
	await showPage(u, 'FPL', 0);
}

/** On the ground at KPDX with FPL 0, after the start */
export const GROUND_BOOT: NonNullable<ScreenDescription['boot']> = {
	position: KPDX,
	storage: savedFlightplan(0, ROUTE.map(facility)),
};

/** On the ground at KSEA with FPL 0 from KSEA to KBFI */
export const PROCEDURES_BOOT: NonNullable<ScreenDescription['boot']> = {
	position: place('KSEA'),
	storage: savedFlightplan(0, [facility('KSEA'), facility('KBFI')]),
};

/** Lets the unit add what APT 7 or APT 8 shows, and answers the messages */
async function addToFpl0(u: HeadlessUnit): Promise<void> {
	u.panel.ent();
	await wait(2000);
	await answerMessages(u);
}

/**
 * Loads the SID BANGR9 of KSEA, the STAR CHINS5 with the transition YKM and the approach RNAV 32L of KBFI into FPL 0, and
 * shows FPL 0 with the cursor off
 */
export async function loadProcedures(u: HeadlessUnit): Promise<void> {
	await bangr9Waypoints(u);
	await addToFpl0(u);
	// APT 7 of KBFI: the SIDs, then the STARs
	await apt7(u, 'KBFI');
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
	await addToFpl0(u);
	await apt8(u, 'KBFI');
	u.panel.crsr();
	await u.ticks(4);
	u.panel.ent();
	await u.ticks(8);
	u.panel.ent();
	await u.ticks(8);
	await addToFpl0(u);
	// The loaded approach raises messages a while later
	await wait(20000);
	await answerMessages(u);
	// The message Press ALT To Set Baro lasts until the ALT page has been shown; ALT goes on to ALT 2 and then back
	for (let i = 0; i < 3; i++) {
		u.panel.alt();
		await u.ticks(8);
	}
	await showPage(u, 'FPL', 0);
}

/** Turns the knob of the cursor by the clicks, one display tick at a time */
export async function turn(u: HeadlessUnit, clicks: number): Promise<void> {
	u.panel.outer(clicks);
	await u.ticks(4);
}
