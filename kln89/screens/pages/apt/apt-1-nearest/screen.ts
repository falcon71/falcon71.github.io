import {defineScreen, place, pointFrom, showNearest, showPage, wait} from '../../../../generator/api.ts';
import {DIS, ACTIVE, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'APT 1 page of a nearest airport',
	// 3 NM east of KSEA
	boot: {position: pointFrom(place('KSEA'), 100, 3)},
	steps: async u => {
		await wait(20000);
		// The second airport of the nearest list
		await showNearest(u, 'APT', 2);
		await showPage(u, 'APT', 1);
		await u.ticks(8);
	},
	fields: [
		{id: 'ident', find: {re: /KRNT/, area: 'P', row: 0}},
		{id: 'rank', find: {re: /(?<=KRNT  )\d/, area: 'P', row: 0}},
		{id: 'elevation', find: {re: /\d+ft/, area: 'P', row: 0}},
		{id: 'name', find: {area: 'P', row: 1}},
		{id: 'length', find: {re: /\d+ft/, area: 'P', row: 2}},
		{id: 'surface', find: {re: /HRD/, area: 'P', row: 2}},
		{id: 'lighting', find: {re: /L\w*(?= *$)/, area: 'P', row: 2}},
		{id: 'bearing', find: {re: />.*nm/, area: 'P', row: 3}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
