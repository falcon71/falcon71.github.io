// The user waypoints that the screens of the USR pages, the Save page and OTH 4 share.
import {place, pointFrom, wait, type HeadlessUnit} from '../../generator/api.ts';
import {addUserWaypoint} from '../../../vendor/kln89/kln89/test/harness/userWaypoints';
import {setFlightplan} from '../../../vendor/kln89/kln89/test/harness/flightplan';

/** 8 NM southwest of KSEA, where HOME lies */
export const HOME = pointFrom(place('KSEA'), 220, 8);

/** Stores the user waypoint HOME, as a pilot made it in an earlier creation */
export async function storeHome(u: HeadlessUnit): Promise<void> {
	addUserWaypoint(u.props(), 'HOME', HOME.lat, HOME.lon);
	await wait(1000);
}

/** Stores CAMP, FIXA, HOLD and HOME, and puts HOLD into FPL 3 */
export async function storeFour(u: HeadlessUnit): Promise<void> {
	await storeHome(u);
	const at = (bearing: number, nm: number) => pointFrom(place('KSEA'), bearing, nm);
	addUserWaypoint(u.props(), 'CAMP', at(130, 15).lat, at(130, 15).lon);
	addUserWaypoint(u.props(), 'FIXA', at(300, 12).lat, at(300, 12).lon);
	const hold = addUserWaypoint(u.props(), 'HOLD', at(40, 10).lat, at(40, 10).lon);
	setFlightplan(u.props(), 3, [hold]);
	await wait(1000);
}
