import {defineScreen, place, showPage} from '../../../../generator/api.ts';
import {showAirport} from '../../../shared/apt-pages.ts';
import {DIS, ACTIVE, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'APT 1 page',
	boot: {position: place('KSEA')},
	steps: async u => {
		await showAirport(u, 'KSEA');
		await showPage(u, 'APT', 1);
		await u.ticks(8);
	},
	fields: [
		{id: 'ident', find: {re: /KSEA/, area: 'P', row: 0}},
		{id: 'elevation', find: {re: /\d+ft/, area: 'P', row: 0}},
		{id: 'name', find: {area: 'P', row: 1}},
		{id: 'city', find: {area: 'P', row: 2}},
		{id: 'region', find: {area: 'P', row: 3}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
