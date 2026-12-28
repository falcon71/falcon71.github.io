import {defineScreen, place, pointFrom, showPage} from '../../../../generator/api.ts';
import {showAirport} from '../../../shared/apt-pages.ts';
import {DIS, ACTIVE, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'APT 2 page',
	// 3 NM east of KSEA
	boot: {position: pointFrom(place('KSEA'), 100, 3)},
	steps: async u => {
		await showAirport(u, 'KSEA');
		await showPage(u, 'APT', 2);
		await u.ticks(8);
	},
	fields: [
		{id: 'ident', find: {re: /KSEA/, area: 'P', row: 0}},
		{id: 'pos', find: [{area: 'P', row: 1}, {area: 'P', row: 2}]},
		{id: 'bearing', find: {re: />.*nm/, area: 'P', row: 3}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
