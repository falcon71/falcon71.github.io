import {defineScreen, place, showPage, wait} from '../../../../generator/api.ts';
import {storeHome} from '../../../shared/user-waypoints.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'USR 1 of a user waypoint',
	boot: {position: place('KSEA')},
	steps: async u => {
		await storeHome(u);
		await showPage(u, 'USR', 1);
		await wait(2000);
	},
	fields: [
		{id: 'ident', find: {re: /HOME/, area: 'P'}},
		{id: 'lat', find: {re: /[NS] *\d+°[\d.]+'/, area: 'P'}},
		{id: 'lon', find: {re: /[EW] *\d+°[\d.]+'/, area: 'P'}},
		{id: 'bearing', find: {re: />.*nm/, area: 'P'}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
