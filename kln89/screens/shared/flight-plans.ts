// The states of the unit that the screens of the Flight plans page share: FPL 1 holds KPDX, KOLM and KSEA with the
// aircraft at KPDX, and a full FPL 0.
import {facility, place, savedFlightplan, type ScreenDescription} from '../../generator/api.ts';

export const PLAN = ['KPDX', 'KOLM', 'KSEA'];

/** FPL 1 holds the three airports, stored as the unit keeps a flight plan while it is off. */
export const BOOT_FPL_1: NonNullable<ScreenDescription['boot']> = {
	position: place('KPDX'),
	storage: savedFlightplan(1, PLAN.map(facility)),
};

/** Twenty airports, the most a flight plan holds, down the coast from Bellingham to Eugene */
export const FULL_PLAN = [
	'KBLI', 'KORS', 'KFHR', 'KCLM', 'KPAE', 'KRNT', 'KBFI', 'KSEA', 'KPWT', 'KTIW', 'KPLU', 'KOLM', 'KSHN', 'KHQM',
	'KAST', 'KPDX', 'KHIO', 'KUAO', 'KSLE', 'KEUG',
];
