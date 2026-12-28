import {defineScreen, showPage, wait} from '../../../../generator/api.ts';
import {HOME} from '../../../shared/user-waypoints.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'USR 0 with no user waypoint stored',
	boot: {position: HOME},
	steps: async u => {
		await showPage(u, 'USR', 0);
		await wait(2000);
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
		PAGE,
	],
});
