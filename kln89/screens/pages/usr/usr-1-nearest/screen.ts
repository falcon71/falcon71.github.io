import {defineScreen, place, pointFrom, showNearest, wait} from '../../../../generator/api.ts';
import {storeHome} from '../../../shared/user-waypoints.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'USR 1 of a nearest user waypoint',
	// 5 NM south of KSEA
	boot: {position: pointFrom(place('KSEA'), 180, 5)},
	steps: async u => {
		await storeHome(u);
		await wait(10000);
		await showNearest(u, 'USR');
		await wait(2000);
	},
	fields: [
		{id: 'ident', find: {re: /HOME/, area: 'P'}},
		{id: 'rank', find: {re: /(?<=HOME  )1/, area: 'P'}},
		{id: 'lat', find: {re: /[NS] *\d+°[\d.]+'/, area: 'P'}},
		{id: 'lon', find: {re: /[EW] *\d+°[\d.]+'/, area: 'P'}},
		{id: 'bearing', find: {re: />.*nm/, area: 'P'}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
