// The waypoint remarks that the screens of OTH 5 share: those of two airports and of one user waypoint.
import {facility, wait, type HeadlessUnit} from '../../generator/api.ts';
import {addUserWaypoint} from '../../../vendor/kln89/kln89/test/harness/userWaypoints';
import {HOME} from './user-waypoints.ts';

/** Stores the user waypoint HOME and writes a remark for it, KTIW and KBFI */
export async function storeRemarks(u: HeadlessUnit): Promise<void> {
	const home = addUserWaypoint(u.props(), 'HOME', HOME.lat, HOME.lon);
	const remarks = u.props().remarks;
	remarks.saveRemarks(home.icaoStruct, ['GRASS', '', '']);
	remarks.saveRemarks(facility('KTIW').icaoStruct, ['BRUNCH', '', '']);
	remarks.saveRemarks(facility('KBFI').icaoStruct, ['SELF FUEL', '', '']);
	await wait(1000);
}
