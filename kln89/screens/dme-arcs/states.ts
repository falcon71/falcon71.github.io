// The states that the screens of DME arcs share. The approach VOR/DME 27 of KYKM (VOR/D 27 on APT 8) with the IAF WIKIK
// flies an arc of 13 NM around the VOR YKM, counterclockwise from its 221 radial to its 094 radial, ending at FAYCE. The
// SID GROMO4 of KYKM with the transition PAPPS flies one of 9 NM around YKM from GROMO to OHKAR. The radials are magnetic;
// YKM has a published magnetic variation of 21° east.
import {
	ADJUST_COURSE_DELAY, answerMessages, courseDeg, distanceNm, facility, flyAircraft, place, pointFrom, savedFlightplan,
	showPage, wait, type Aircraft, type HeadlessUnit, type ScreenDescription,
} from '../../generator/api.ts';
import {apt7, apt8} from '../shared/apt-7-8.ts';
import {nav4Boot} from '../shared/nav4.ts';

const YKM = place('YKM');
const KYKM = place('KYKM');
/** The magnetic variation of YKM, which turns its magnetic radials into true ones */
const YKM_VARIATION = 21;
/** The radius of the approach's arc in NM */
const RADIUS = 13;

/** The magnetic radial of YKM the position lies on */
export function radialOfYkm(position: {lat: number; lon: number}): number {
	return (courseDeg(YKM, position) - YKM_VARIATION + 360) % 360;
}

/** On the way from KDLS to KYKM, 44 NM out on the 187 radial of YKM, which is within the approach's arc */
const EN_ROUTE = pointFrom(YKM, 187 + YKM_VARIATION, 44);

/** FPL 0 from KDLS to KYKM */
export const EN_ROUTE_BOOT: NonNullable<ScreenDescription['boot']> = {
	position: EN_ROUTE,
	storage: savedFlightplan(0, [facility('KDLS'), facility('KYKM')]),
};

/** The same for a screen of NAV 4: actual track up with this range scale, which shows the arc ahead large */
export function mapBoot(nav4Range: number): NonNullable<ScreenDescription['boot']> {
	return nav4Boot({nav4Range, nav4Orientation: 'TK'}, EN_ROUTE_BOOT);
}

/** Flies toward KYKM and answers the course message of the leg */
export async function enRoute(u: HeadlessUnit): Promise<Aircraft> {
	const aircraft = flyAircraft({...EN_ROUTE, altitudeFt: 7500, groundspeedKt: 140, trackTrue: courseDeg(EN_ROUTE, KYKM)});
	await wait(ADJUST_COURSE_DELAY + 2000);
	await answerMessages(u);
	return aircraft;
}

/**
 * The approach VOR/D 27 with the IAF WIKIK chosen on APT 8: its waypoints, with the cursor on ADD TO FPL 0?. The aircraft
 * is on the 187 radial, so the unit computes the DME arc waypoint D187M there
 */
export async function vor27Waypoints(u: HeadlessUnit): Promise<Aircraft> {
	const aircraft = await enRoute(u);
	await apt8(u, 'KYKM');
	u.panel.crsr();
	await u.ticks(4);
	// The second approach of the list, then the fifth IAF
	u.panel.outer(1);
	await u.ticks(4);
	u.panel.ent();
	await u.ticks(8);
	u.panel.outer(4);
	await u.ticks(4);
	u.panel.ent();
	await u.ticks(8);
	return aircraft;
}

/**
 * The approach added to FPL 0 and its messages answered. Within 30 NM of the airport the approach arms, which asks for the
 * baro setting: that message goes once the ALT page has been shown, and ALT goes on to ALT 2 and back
 */
export async function loadVor27(u: HeadlessUnit): Promise<Aircraft> {
	const aircraft = await vor27Waypoints(u);
	u.panel.ent();
	await wait(2000);
	await answerMessages(u);
	await wait(ADJUST_COURSE_DELAY + 2000);
	await answerMessages(u);
	return aircraft;
}

/** Arming asks for the baro setting; the pilot looks at the ALT page, and answers the course message */
async function answerArming(u: HeadlessUnit): Promise<void> {
	await wait(ADJUST_COURSE_DELAY + 2000);
	await answerMessages(u);
	for (let i = 0; i < 3; i++) {
		u.panel.alt();
		await u.ticks(8);
	}
	await answerMessages(u);
}

/**
 * The approach loaded, then a vector: 28 NM out on the 187 radial, on a track of 038° true that meets the arc near its 170
 * radial, east of D187M
 */
export async function onVector(u: HeadlessUnit): Promise<Aircraft> {
	const aircraft = await loadVor27(u);
	Object.assign(aircraft, pointFrom(YKM, 187 + YKM_VARIATION, 28), {trackTrue: 38});
	await answerArming(u);
	return aircraft;
}

/** NAV 4, its knob pulled: the scanning window starts on the active waypoint, which is the DME arc waypoint, and CLR asks MOVE? */
export async function askMoveOnNav4(u: HeadlessUnit): Promise<Aircraft> {
	const aircraft = await onVector(u);
	await showPage(u, 'NAV', 4);
	await u.ticks(8);
	u.panel.pullScan();
	await u.ticks(4);
	u.panel.clr();
	await u.ticks(8);
	return aircraft;
}

/** The DME arc waypoint moved on NAV 4, the knob pushed in and the course message of the new leg answered */
export async function movedOnNav4(u: HeadlessUnit): Promise<Aircraft> {
	const aircraft = await askMoveOnNav4(u);
	u.panel.ent();
	await u.ticks(8);
	u.panel.pushScan();
	await wait(ADJUST_COURSE_DELAY + 2000);
	await answerMessages(u);
	return aircraft;
}

/**
 * After the move the aircraft flies on to the arc, turns onto it and follows it around YKM, second by second, as far as
 * the 163 radial, so that the unit sequences the DME arc waypoint as in flight. FAYCE is the active waypoint
 */
export async function onArc(u: HeadlessUnit): Promise<Aircraft> {
	const aircraft = await movedOnNav4(u);
	while (distanceNm(YKM, aircraft) > RADIUS + 0.4) await wait(1000);
	while (radialOfYkm(aircraft) > 163) {
		// Counterclockwise the course of the arc is the radial less 90°; the rest leads back to 13 NM
		const off = distanceNm(YKM, aircraft) - RADIUS;
		aircraft.trackTrue = courseDeg(YKM, aircraft) - 90 - Math.max(-30, Math.min(30, off * 60));
		await wait(1000);
	}
	await answerMessages(u);
	return aircraft;
}

/** The unit on the ground at KYKM, FPL 0 empty */
export const GROUND_BOOT: NonNullable<ScreenDescription['boot']> = {position: KYKM};

/** GROMO4 with the transition PAPPS added to the empty FPL 0, KYKM with it, and FPL 0 shown with the cursor off */
export async function loadGromo4(u: HeadlessUnit): Promise<void> {
	await apt7(u, 'KYKM');
	u.panel.crsr();
	await u.ticks(4);
	u.panel.ent();
	await u.ticks(8);
	// PAPPS is the third of the transitions
	u.panel.outer(2);
	await u.ticks(4);
	u.panel.ent();
	await u.ticks(8);
	u.panel.ent();
	await u.ticks(8);
	// The question whether to add KYKM
	u.panel.ent();
	await wait(ADJUST_COURSE_DELAY + 2000);
	await answerMessages(u);
	await showPage(u, 'FPL', 0);
	await u.ticks(8);
}
