// The state the screens of VNAV and of ALT 2 share: the stored flight plan from KPDX to KSEA, flown at 123 kt toward
// KSEA, with a descent planned on ALT 2 to 3,000 ft 5 NM before KSEA, at 700 fpm and 123 kt.
import {
	ADJUST_COURSE_DELAY, answerMessages, courseDeg, facility, flyAircraft, place, pointFrom, savedFlightplan, wait,
	type Aircraft, type FieldDef, type HeadlessUnit, type ScreenDescription,
} from '../../generator/api.ts';

const KPDX = place('KPDX');
const KSEA = place('KSEA');

/** The point on the leg from KPDX, `nm` NM short of KSEA */
export function short(nm: number): {lat: number; lon: number} {
	return pointFrom(KSEA, courseDeg(KSEA, KPDX), nm);
}

/** On the leg to KSEA, `nm` NM short of it */
export function boot(nm: number): NonNullable<ScreenDescription['boot']> {
	return {position: short(nm), storage: savedFlightplan(0, [facility('KPDX'), facility('KSEA')])};
}

/** Flies the leg at 123 kt from `nm` NM short of KSEA, and a pilot answers the message of the active leg on the indicator */
export async function fly(u: HeadlessUnit, nm: number, altitudeFt = 7500): Promise<Aircraft> {
	const at = short(nm);
	const aircraft = flyAircraft({...at, altitudeFt, groundspeedKt: 123, trackTrue: courseDeg(at, KSEA)});
	await wait(ADJUST_COURSE_DELAY + 2000);
	await answerMessages(u);
	return aircraft;
}

/** ALT 2 as the ALT button opens it: over ALT 1, with the cursor on the selected altitude */
export async function openAlt2(u: HeadlessUnit): Promise<void> {
	u.panel.alt();
	await u.ticks();
	u.panel.alt();
	await u.ticks();
}

/** ALT 2 with the selected altitude 3,000 ft, KSEA, the offset -05 and the groundspeed 123, the cursor on the groundspeed */
export async function enterDescent(u: HeadlessUnit): Promise<void> {
	await openAlt2(u);
	u.panel.inner(30);
	// Past the waypoint, which stays the active one, to the offset
	u.panel.outer(2);
	u.panel.inner(-5);
	u.panel.outer(1);
	u.panel.inner(123);
	await u.ticks();
}

/** The cursor moved onto the vertical speed, which starts VNAV at the vertical speed shown */
export async function startVnav(u: HeadlessUnit): Promise<void> {
	u.panel.outer(1);
	await u.ticks();
}

/** The vertical speed turned to -0700, which lays the path anew. The cursor stays on it. */
export async function planDescent(u: HeadlessUnit): Promise<void> {
	await enterDescent(u);
	await startVnav(u);
	for (let i = 0; i < 10 && !u.screen.text()[3].includes('-0700'); i++) {
		u.panel.inner(-1);
		await u.ticks();
	}
}

/** The fields of ALT 2 with an altitude input, without those of the status column */
export const ALT_2: FieldDef[] = [
	{id: 'title', find: {area: 'P', row: 0}},
	{id: 'ind', find: {re: /\d{5}(?= to)/, area: 'P', row: 1}},
	{id: 'sel', find: {re: /to :\d{5}/, area: 'P', row: 1}},
	{id: 'wpt', find: {area: 'P', row: 2, from: 0, to: 6}},
	{id: 'dist', find: {re: /: +[+-]\d\dnm/, area: 'P', row: 2}},
	{id: 'gs', find: {re: /GS:\d{3}/, area: 'P', row: 3}},
	{id: 'vs', find: {re: /[+-]\d{4}fpm/, area: 'P', row: 3}},
];
