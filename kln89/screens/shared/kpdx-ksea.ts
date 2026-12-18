// The state of the unit that the hello world's screens share: flying the stored flight plan from KPDX to KSEA, halfway
// between them, at 123 kt.
import {
	answerMessages, courseDeg, facility, flyAircraft, place, savedFlightplan, wait, type HeadlessUnit,
	type ScreenDescription,
} from '../../generator/api.ts';
import {ADJUST_COURSE_DELAY} from '../../../vendor/kln89/kln89/src/data/ModeMessages';

const KPDX = place('KPDX');
const KSEA = place('KSEA');
const POSITION = {lat: (KPDX.lat + KSEA.lat) / 2, lon: (KPDX.lon + KSEA.lon) / 2};

export const BOOT: NonNullable<ScreenDescription['boot']> = {
	position: POSITION,
	storage: savedFlightplan(0, [facility('KPDX'), facility('KSEA')]),
};

/**
 * Flies the leg to KSEA, long enough for the unit to raise what the active plan raises, and answers it as a pilot does:
 * `Adj Nav Crs to`, since the unit reads the course of the indicator, which stands at 0.
 */
export async function fly(u: HeadlessUnit): Promise<void> {
	flyAircraft({...POSITION, altitudeFt: 5500, groundspeedKt: 123, trackTrue: courseDeg(POSITION, KSEA)});
	await wait(ADJUST_COURSE_DELAY + 2000);
	await answerMessages(u);
}
