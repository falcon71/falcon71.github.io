// The states that the screens of Non-precision approaches share: the flight from KSEA to KOLM with the RNAV (GPS) RWY 17
// approach of KOLM over the IAF CARRO. The harness's unit is approved for approaches, which gives it APT 8.
import {
	ADJUST_COURSE_DELAY, answerMessages, courseDeg, facility, flyAircraft, place, pointFrom, savedFlightplan, showPage, wait,
	type Aircraft, type HeadlessUnit, type ScreenDescription,
} from '../../generator/api.ts';
import {apt8} from '../shared/apt-7-8.ts';

export const KSEA = place('KSEA');
export const KOLM = place('KOLM');
export const CARRO = place('CARRO');
export const BOSTO = place('BOSTO');
export const OPOYU = place('OPOYU');

/** 4 NM out of KSEA toward CARRO, about 34 NM from KOLM, outside the 30 NM at which the approach arms by itself */
export const START = pointFrom(KSEA, courseDeg(KSEA, CARRO), 4);

/** En route from KSEA to KOLM, about 34 NM out, with FPL 0 from KSEA to KOLM */
export const BOOT: NonNullable<ScreenDescription['boot']> = {
	position: START,
	storage: savedFlightplan(0, [facility('KSEA'), facility('KOLM')]),
};

/** Waits until the unit has raised the course message of a new leg, and answers it */
export async function answerCourse(u: HeadlessUnit): Promise<void> {
	await wait(ADJUST_COURSE_DELAY + 2000);
	await answerMessages(u);
}

/** Puts the aircraft at a position with its groundspeed and its track; it flies on from there */
export function moveTo(aircraft: Aircraft, at: {lat: number; lon: number}, groundspeedKt: number, trackTrue: number): void {
	Object.assign(aircraft, {lat: at.lat, lon: at.lon, groundspeedKt, trackTrue});
}

/** Flies the leg to KOLM at 120 kt and answers the course message of the leg */
export async function flyStart(u: HeadlessUnit): Promise<Aircraft> {
	const aircraft = flyAircraft({...START, altitudeFt: 5000, groundspeedKt: 120, trackTrue: courseDeg(START, KOLM)});
	await answerCourse(u);
	return aircraft;
}

/** APT 8 of KOLM with the cursor on its first approach, RNAV 17 */
export async function cursorOnRnav17(u: HeadlessUnit): Promise<void> {
	await apt8(u, 'KOLM');
	u.panel.crsr();
	await u.ticks(4);
}

/** RNAV 17 chosen: its IAFs, with the cursor on the first, CARRO */
export async function rnav17Iafs(u: HeadlessUnit): Promise<void> {
	await cursorOnRnav17(u);
	u.panel.ent();
	await u.ticks(8);
}

/** CARRO chosen: the waypoints of the approach, with the cursor on ADD TO FPL 0? */
export async function rnav17Waypoints(u: HeadlessUnit): Promise<void> {
	await rnav17Iafs(u);
	u.panel.ent();
	await u.ticks(8);
}

/** From BOOT: loads RNAV 17 over CARRO into FPL 0, which holds KOLM. The unit shows FPL 0 with the cursor off */
export async function loadRnav17(u: HeadlessUnit): Promise<Aircraft> {
	const aircraft = await flyStart(u);
	await rnav17Waypoints(u);
	u.panel.ent();
	await u.ticks(8);
	await answerCourse(u);
	return aircraft;
}

/** RNAV 17 loaded, FPL 0 with the cursor on the approach header */
export async function cursorOnHeader(u: HeadlessUnit): Promise<void> {
	await loadRnav17(u);
	await showPage(u, 'FPL', 0);
	u.panel.crsr();
	await u.ticks(4);
	// Up to the first waypoint, then down over the title of the column to the header
	u.panel.outer(-20);
	await u.ticks(4);
	u.panel.outer(2);
	await u.ticks(4);
}

/** Answers Press ALT To Set Baro the way a pilot does: ALT 1, ALT 2 and back to the page before */
export async function answerAlt(u: HeadlessUnit): Promise<void> {
	for (let i = 0; i < 3; i++) {
		u.panel.alt();
		await u.ticks(8);
	}
	await answerMessages(u);
}

/** On the final course from BOSTO to OPOYU, `nm` NM before OPOYU */
export function onFinal(nm: number): {lat: number; lon: number} {
	return pointFrom(OPOYU, courseDeg(OPOYU, BOSTO), nm);
}

/**
 * From BOOT: loads the approach and flies into the 30 NM at which it arms, 7 NM before CARRO on the leg from KSEA, about
 * 25 NM from KOLM. Leaves Press ALT To Set Baro unread
 */
export async function arming(u: HeadlessUnit): Promise<Aircraft> {
	const aircraft = await loadRnav17(u);
	const at = pointFrom(CARRO, courseDeg(CARRO, KSEA), 7);
	moveTo(aircraft, at, 120, courseDeg(at, CARRO));
	await wait(5000);
	return aircraft;
}

/** From BOOT: armed, Press ALT To Set Baro answered and the CDI scale factor down to 1 NM */
export async function armed(u: HeadlessUnit): Promise<Aircraft> {
	const aircraft = await arming(u);
	await answerAlt(u);
	await wait(30000);
	await answerMessages(u);
	return aircraft;
}

/**
 * From armed: flies the legs over CARRO and BOSTO, one step before and after each fix so that the unit sequences, to
 * 5 NM before the FAF OPOYU on the leg from BOSTO
 */
export async function armedOnFinal(u: HeadlessUnit): Promise<Aircraft> {
	const aircraft = await armed(u);
	const toBosto = courseDeg(CARRO, BOSTO);
	const final = courseDeg(BOSTO, OPOYU);
	const steps: [{lat: number; lon: number}, number][] = [
		[pointFrom(CARRO, (toBosto + 180) % 360, 1), toBosto],
		[pointFrom(CARRO, toBosto, 1), toBosto],
		[pointFrom(BOSTO, (toBosto + 180) % 360, 1), toBosto],
		[pointFrom(BOSTO, final, 1), final],
		[onFinal(5), final],
	];
	for (const [at, track] of steps) {
		moveTo(aircraft, at, 100, track);
		await wait(8000);
	}
	await answerCourse(u);
	return aircraft;
}

/** From armedOnFinal: 1.9 NM before the FAF and on toward it, where the approach becomes active */
export async function activeOnFinal(u: HeadlessUnit): Promise<Aircraft> {
	const aircraft = await armedOnFinal(u);
	moveTo(aircraft, onFinal(1.9), 100, courseDeg(BOSTO, OPOYU));
	await wait(5000);
	return aircraft;
}

/**
 * From activeOnFinal: past the FAF, 3 NM on toward the MAP RW17, and then over the airport, half a mile past the
 * threshold of runway 17, the MAP
 */
export async function pastMap(u: HeadlessUnit): Promise<Aircraft> {
	const aircraft = await activeOnFinal(u);
	const course = courseDeg(BOSTO, OPOYU);
	moveTo(aircraft, pointFrom(OPOYU, course, 0.5), 100, course);
	await wait(8000);
	moveTo(aircraft, pointFrom(OPOYU, course, 3), 100, course);
	await answerCourse(u);
	moveTo(aircraft, KOLM, 100, course);
	await wait(5000);
	return aircraft;
}

/** NAV 1 with its second line on the CDI scale factor, cursor off */
export async function nav1Scale(u: HeadlessUnit): Promise<void> {
	await showPage(u, 'NAV', 1);
	u.panel.crsr();
	await u.ticks(4);
	// From the D-bar over the direction to fly to the CDI scale factor
	u.panel.clr();
	u.panel.clr();
	await u.ticks(4);
	u.panel.crsr();
	await u.ticks(4);
}
