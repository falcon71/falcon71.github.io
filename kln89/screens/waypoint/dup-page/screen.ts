import {defineScreen, place, pointFrom} from '../../../generator/api.ts';
import {typeIdent} from '../../../../vendor/kln89/kln89/test/harness/identEntry';
import {addUserWaypoint} from '../../../../vendor/kln89/kln89/test/harness/userWaypoints';
import {ACTIVE, CRSR, DIS, MODE, PROMPT} from '../../shared/status-column.ts';

// 5 NM south of KSEA, near the VORTAC SEA
const POSITION = pointFrom(place('KSEA'), 180, 5);

defineScreen(import.meta.url, {
	title: 'The Duplicate Waypoint page',
	boot: {position: POSITION},
	steps: async u => {
		// A user waypoint SEA at the present position, next to the VORTAC of the same ident
		addUserWaypoint(u.props(), 'SEA', POSITION.lat, POSITION.lon);
		await u.ticks(4);
		// SEA entered on the Direct To page: two waypoints have that identifier
		u.panel.directTo();
		await u.ticks();
		await typeIdent(u, 'SEA', 2, 11);
		u.panel.ent();
		await u.ticks(4);
	},
	fields: [
		{id: 'ident', find: {re: /SEA/, area: 'P', row: 0}},
		{id: 'header', find: {re: /Typ Area/, area: 'P', row: 0}},
		{id: 'count', find: {re: /2(?= +1 )/, area: 'P', row: 1}},
		{id: 'first', find: {re: /1 USR +\?/, area: 'P', row: 1}},
		{id: 'second', find: {re: /2 VOR USA\?/, area: 'P', row: 2}},
		DIS,
		ACTIVE,
		PROMPT,
		MODE,
		CRSR,
	],
});
