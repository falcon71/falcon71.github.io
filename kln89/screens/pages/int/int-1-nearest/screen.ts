import {defineScreen, place, pointFrom, showNearest, wait} from '../../../../generator/api.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'INT 1 of a nearest intersection',
	// 0.3 NM west of LOFAL
	boot: {position: pointFrom(place('LOFAL'), 270, 0.3)},
	steps: async u => {
		await wait(10000);
		await showNearest(u, 'INT');
		await wait(2000);
	},
	fields: [
		{id: 'ident', find: {re: /LOFAL/, area: 'P', row: 0}},
		{id: 'rank', find: {re: /(?<=LOFAL +)1/, area: 'P', row: 0}},
		{id: 'lat', find: {re: /[NS] *\d+°[\d.]+'/, area: 'P'}},
		{id: 'lon', find: {re: /[EW] *\d+°[\d.]+'/, area: 'P'}},
		{id: 'bearing', find: {re: />.*nm/, area: 'P'}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
