import {defineScreen, place, pointFrom, showNearest, wait} from '../../../../generator/api.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'VOR 1 of a nearest VOR',
	// 8 NM east of the Paine VOR
	boot: {position: pointFrom(place('PAE'), 90, 8)},
	steps: async u => {
		await wait(10000);
		await showNearest(u, 'VOR');
		await wait(2000);
	},
	fields: [
		{id: 'ident', find: {re: /PAE/, area: 'P', row: 0}},
		{id: 'rank', find: {re: /(?<=PAE +)1(?= )/, area: 'P', row: 0}},
		{id: 'freq', find: {re: /\d+\.\d\d/, area: 'P', row: 0}},
		{id: 'name', find: {area: 'P', row: 1}},
		{id: 'bearing', find: {re: />.*nm/, area: 'P'}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
