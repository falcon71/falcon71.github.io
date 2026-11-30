// A unit that searches for the satellites and has no position yet: the state in which a pilot corrects the position on
// SET 1
import {place, wait, type ScreenDescription} from '../../generator/api.ts';
import type {HeadlessUnit} from '../../../vendor/kln90b/test/harness/boot';

/** On the ground at KSEA, set to a REAL start, so that the unit searches after a power cycle. */
export const SEARCHING_BOOT: NonNullable<ScreenDescription['boot']> = {
	position: place('KSEA'), seed: 12, storage: {fastGpsAcquisition: false},
};

/** From SEARCHING_BOOT: turns the unit off and on without the ephemeris data and approves the self test. */
export async function startSearching(u: HeadlessUnit): Promise<void> {
	u.props.sensors.in.gps.gpsSatComputer.eraseCachedEphemeris();
	await u.panel.powerCycle();
	await wait(19000);
	await u.panel.approveSelfTest();
}
