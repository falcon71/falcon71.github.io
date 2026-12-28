// The state the screens of Sequencing and turn anticipation share: FPL 0 from KPDX over KOLM to KSEA, the aircraft at
// 120 kt on the leg to KOLM, where the route turns right by about 49° onto the leg to KSEA. At 120 kt turn anticipation
// begins about 0.4 NM before KOLM and the waypoint alert about 0.7 NM before that.
import {
	ADJUST_COURSE_DELAY, answerMessages, courseDeg, facility, flyAircraft, place, pointFrom, savedFlightplan, wait,
	type HeadlessUnit, type ScreenDescription,
} from '../../generator/api.ts';

const KOLM = place('KOLM');
/** The aircraft flies on through the steps, so it starts before the alert: 1.4 NM before KOLM */
const START = pointFrom(KOLM, courseDeg(KOLM, place('KPDX')), 1.4);

export const BOOT: NonNullable<ScreenDescription['boot']> = {
	position: START,
	storage: savedFlightplan(0, [facility('KPDX'), facility('KOLM'), facility('KSEA')]),
};

/** Flies the leg to KOLM into the waypoint alert, and a pilot answers the message of the active leg on the indicator */
export async function inAlert(u: HeadlessUnit): Promise<void> {
	flyAircraft({...START, altitudeFt: 5500, groundspeedKt: 120, trackTrue: courseDeg(START, KOLM)});
	await wait(ADJUST_COURSE_DELAY + 2000);
	await answerMessages(u);
}

/**
 * From the alert on past the point where turn anticipation begins: the transition has begun, KOLM is still the active
 * waypoint. Its beginning changes the desired track, which raises Adj Nav Crs to, and the pilot turns the indicator.
 */
export async function inTurn(u: HeadlessUnit): Promise<void> {
	await inAlert(u);
	await wait(15000);
	await answerMessages(u);
}
