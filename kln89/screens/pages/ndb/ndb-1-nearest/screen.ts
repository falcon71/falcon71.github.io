import {defineScreen, place, pointFrom, showNearest, wait} from '../../../../generator/api.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'NDB 1 of a nearest NDB',
	// 5 NM east of the Friday Harbor NDB
	boot: {position: pointFrom(place('FHR'), 90, 5)},
	steps: async u => {
		await wait(10000);
		await showNearest(u, 'NDB');
		await wait(2000);
	},
	fields: [
		{id: 'ident', find: {re: /FHR/, area: 'P', row: 0}},
		{id: 'rank', find: {re: /(?<=FHR +)1(?= )/, area: 'P', row: 0}},
		{id: 'freq', find: {re: /284/, area: 'P', row: 0}},
		{id: 'name', find: {area: 'P', row: 1}},
		{id: 'bearing', find: {re: />.*nm/, area: 'P'}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
