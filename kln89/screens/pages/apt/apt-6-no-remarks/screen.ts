import {defineScreen, place, showPage} from '../../../../generator/api.ts';
import {showAirport} from '../../../shared/apt-pages.ts';
import {DIS, ACTIVE, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'APT 6 page without airport remarks',
	boot: {position: place('KSEA')},
	steps: async u => {
		await showAirport(u, 'KTIW');
		await showPage(u, 'APT', 6);
		await u.ticks(8);
	},
	fields: [
		{id: 'ident', find: {re: /KTIW/, area: 'P', row: 0}},
		{id: 'remark', find: {area: 'P', row: 1}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
