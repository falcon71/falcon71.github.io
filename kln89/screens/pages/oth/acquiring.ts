// A state of the unit that screens share: a Real start that remembers its position and the almanac, but not the
// ephemeris data of the satellites, so that the receiver still searches when the knobs reach a page.
import {setting, wait, type HeadlessUnit, type ScreenDescription, place} from '../../../generator/api.ts';
import {powerCycleToFrame} from '../../../../vendor/kln89/kln89/test/harness/pages';

export const ACQUIRING_BOOT: NonNullable<ScreenDescription['boot']> = {
	position: place('KSEA'), seed: 12, storage: {[setting('fastGpsAcquisition')]: false},
};

export async function powerOnAcquiring(u: HeadlessUnit): Promise<void> {
	u.props().gps.gpsSatComputer.eraseCachedEphemeris();
	await powerCycleToFrame(u);
	await wait(2000);
}
