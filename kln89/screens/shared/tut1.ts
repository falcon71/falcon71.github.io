// The state of the unit that the screens of tutorial flight 1 share: Friday Harbor (KFHR) direct to Tacoma Narrows
// (KTIW), with no flight plan. The direct-to is made on the ground at KFHR; the screens en route put the aircraft on the
// direct line at 110 kt, the way the flight goes.
import {
	ADJUST_COURSE_DELAY, answerMessages, CALC_TICK, courseDeg, flyAircraft, place, pointFrom, START_UP_MS, wait, type Aircraft,
	type HeadlessUnit, type ScreenDescription,
} from '../../generator/api.ts';
import {typeIdent} from '../../../vendor/kln89/kln89/test/harness/identEntry';

export const KFHR = place('KFHR');
export const KTIW = place('KTIW');

/** The groundspeed and the altitude of the flight en route. */
export const GROUNDSPEED_KT = 110;
export const ALTITUDE_FT = 4500;

export const tut1Boot: NonNullable<ScreenDescription['boot']> = {position: KFHR};

/** The point on the direct line from KFHR to KTIW, `nm` along it from KFHR. */
export function along(nm: number): {lat: number; lon: number} {
	return pointFrom(KFHR, courseDeg(KFHR, KTIW), nm);
}

/** KTIW entered on the Direct To page with the knobs, the way the tutorial does it: the first step drops the offered waypoint */
export async function enterKtiw(u: HeadlessUnit): Promise<void> {
	u.panel.directTo();
	await u.ticks();
	await typeIdent(u, 'KTIW', 2, 11);
	u.panel.ent();
	await u.ticks(4);
}

/**
 * The direct-to to KTIW made with the aircraft parked at KFHR, before the unit asks for the course of the external
 * indicator: the desired track on NAV 1 flashes. The aircraft is there first: the unit reads the indicator only while the
 * GPS drives it, which the aircraft of the generator sets.
 * @returns the aircraft, which flyAlong moves
 */
export async function approveKtiw(u: HeadlessUnit): Promise<Aircraft> {
	const aircraft = flyAircraft({...KFHR, altitudeFt: 113, groundspeedKt: 0, trackTrue: 0});
	await u.ticks(4);
	await enterKtiw(u);
	// The second ENT approves the waypoint page
	u.panel.ent();
	await u.ticks(2 * CALC_TICK);
	return aircraft;
}

/**
 * The direct-to to KTIW, and the message Adj Nav Crs to that follows, answered on the external indicator the way a pilot
 * does.
 * @returns the aircraft, which flyAlong moves
 */
export async function directToKtiw(u: HeadlessUnit): Promise<Aircraft> {
	const aircraft = await approveKtiw(u);
	await wait(ADJUST_COURSE_DELAY + 2000);
	await answerMessages(u);
	return aircraft;
}

/** Puts the aircraft on the direct line, flying toward KTIW; it reaches the point `nm` from KFHR after `seconds`. */
export async function flyAlong(aircraft: Aircraft, nm: number, seconds = 10): Promise<void> {
	const p = along(nm - GROUNDSPEED_KT * seconds / 3600);
	Object.assign(aircraft, p, {altitudeFt: ALTITUDE_FT, groundspeedKt: GROUNDSPEED_KT, trackTrue: courseDeg(p, KTIW)});
	await wait(seconds * 1000);
}

/** KFHR entered on APT 1 with the knobs, as the tutorial does it; the cursor stays on, on the last character */
export async function enterKfhr(u: HeadlessUnit): Promise<void> {
	// From NAV 1: clockwise past FPL, CAL, SET and OTH to APT
	for (let i = 0; i < 5; i++) {
		u.panel.outer(1);
		await u.ticks(2);
	}
	u.panel.crsr();
	await u.ticks();
	for (let i = 0; i < 4; i++) {
		if (i > 0) u.panel.outer(1);
		await u.ticks();
		while (u.screen.text()[0][8 + i] !== 'KFHR'[i]) {
			u.panel.inner(1);
			await u.ticks(2);
		}
	}
}

/** The unit turned off for ten minutes and on again, as in a cold and dark aircraft, up to the Self Test page */
export async function coldStart(u: HeadlessUnit): Promise<void> {
	u.panel.power();
	await wait(600_000);
	u.panel.power();
	await wait(START_UP_MS);
}

/**
 * The map of NAV 4 turned to actual track up, as the tutorial does it. The cursor comes on at the range scale, the outer
 * knob moves it to Menu?, ENT opens the pop-up menu, the outer knob moves to the map orientation, and the inner knob turns
 * it from north up past desired track up to actual track up. The pop-up menu stays open.
 */
export async function turnMapToTrackUp(u: HeadlessUnit): Promise<void> {
	u.panel.crsr();
	await u.ticks();
	u.panel.outer(-1);
	await u.ticks();
	u.panel.ent();
	await u.ticks();
	u.panel.outer(3);
	await u.ticks();
	u.panel.inner(2);
	await u.ticks(4);
}
