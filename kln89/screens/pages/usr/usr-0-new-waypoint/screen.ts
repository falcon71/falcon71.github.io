import {defineScreen, showPage} from '../../../../generator/api.ts';
import {HOME} from '../../../shared/user-waypoints.ts';
import {ACTIVE, CRSR, DIS, MODE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'USR 0 with the choices to create a user waypoint',
	boot: {position: HOME},
	steps: async u => {
		await showPage(u, 'USR', 0);
		u.panel.keyboard();
		u.panel.type('HOME');
		await u.ticks(4);
		u.panel.keyboard();
		// The cursor stays on the last character entered
		u.panel.outer(-1);
		await u.ticks(4);
	},
	fields: [
		{id: 'ident', find: {re: /(HOME|0(?=\s+USR))/, area: 'P'}},
		{id: 'usrat', find: {re: /USR at:/, area: 'P'}},
		{id: 'latlon', find: {re: /User Pos L\/L\?/, area: 'P'}},
		{id: 'raddis', find: {re: /User Pos R\/D\?/, area: 'P'}},
		{id: 'present', find: {re: /Present Pos\?/, area: 'P'}},
		DIS,
		ACTIVE,
		MODE,
		CRSR,
	],
});
