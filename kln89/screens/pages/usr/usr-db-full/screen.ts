import {defineScreen, showPage, wait} from '../../../../generator/api.ts';
import {addUserWaypoint} from '../../../../../vendor/kln89/kln89/test/harness/userWaypoints';
import {HOME} from '../../../shared/user-waypoints.ts';
import {ACTIVE, DIS} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'USR 0 when the user database is full',
	boot: {position: HOME},
	steps: async u => {
		// 500 user waypoints far away from the aircraft, in the middle of the continent
		for (let i = 0; i < 500; i++) addUserWaypoint(u.props(), `S${String(i).padStart(3, '0')}`, 40 + i * 0.01, -100);
		await wait(2000);
		await showPage(u, 'USR', 1);
		await wait(2000);
		u.panel.keyboard();
		u.panel.type('HOME');
		await u.ticks(8);
		u.panel.keyboard();
		// The fifth cell, then the three choices
		u.panel.outer(3);
		await u.ticks();
		u.panel.ent();
		await u.ticks();
	},
	fields: [
		{id: 'ident', find: {re: /(HOME|0(?=\s+USR))/, area: 'P'}},
		{id: 'usrat', find: {re: /USR at:/, area: 'P'}},
		{id: 'latlon', find: {re: /User Pos L\/L\?/, area: 'P'}},
		{id: 'raddis', find: {re: /User Pos R\/D\?/, area: 'P'}},
		{id: 'present', find: {re: /Present Pos\?/, area: 'P'}},
		{id: 'scratchpad', find: [{area: 'S', row: 2}, {area: 'S', row: 3}]},
		DIS,
		ACTIVE,
	],
});
