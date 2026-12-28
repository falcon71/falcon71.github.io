// The state of the screens of NAV 4's VOR and APT selections: FPL 0 from KELN to KYKM, the aircraft
// 4 NM beside the leg toward KYKM at 123 kt.
import {
	ADJUST_COURSE_DELAY, answerMessages, courseDeg, facility, flyAircraft, place, pointFrom, savedFlightplan, wait, type HeadlessUnit,
	type ScreenDescription,
} from '../../generator/api.ts';
import {nav4Boot, showNav4} from './nav4.ts';

const KELN = place('KELN');
const KYKM = place('KYKM');
const ON_LEG = {lat: KELN.lat + (KYKM.lat - KELN.lat) * 0.7, lon: KELN.lon + (KYKM.lon - KELN.lon) * 0.7};
const POSITION = pointFrom(ON_LEG, courseDeg(KELN, KYKM) + 90, 4);

export const BOOT: NonNullable<ScreenDescription['boot']> = nav4Boot(
	{nav4Range: 20, nav4Vor: true, nav4Apt: true},
	{position: POSITION, storage: savedFlightplan(0, [facility('KELN'), facility('KYKM')])},
);

/** NAV 4 on the way to KYKM, once the nearest lists have answered */
export async function flyToKykm(u: HeadlessUnit): Promise<void> {
	flyAircraft({...POSITION, altitudeFt: 5500, groundspeedKt: 123, trackTrue: courseDeg(POSITION, KYKM)});
	await wait(ADJUST_COURSE_DELAY + 2000);
	await answerMessages(u);
	await showNav4(u);
	await wait(20000);
}
