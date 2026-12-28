import {defineScreen, showPage, wait} from '../../../../generator/api.ts';
import {HOME, storeHome} from '../../../shared/user-waypoints.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'USR 2 of a user waypoint',
	boot: {position: HOME},
	steps: async u => {
		await storeHome(u);
		await showPage(u, 'USR', 2);
		await wait(9000);
	},
	fields: [
		{id: 'ident', find: {re: /HOME/, area: 'P'}},
		{id: 'ref', find: {re: /Ref: +SEA/, area: 'P'}},
		{id: 'rad', find: {re: /Rad: +[\d.]+°/, area: 'P'}},
		{id: 'dist', find: {re: /Dis: +[\d.]+nm/, area: 'P'}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
