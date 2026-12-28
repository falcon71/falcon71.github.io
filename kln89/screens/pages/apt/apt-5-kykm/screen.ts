import {defineScreen, place, showPage} from '../../../../generator/api.ts';
import {showAirport} from '../../../shared/apt-pages.ts';
import {DIS, ACTIVE, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'APT 5 page',
	boot: {position: place('KSEA')},
	steps: async u => {
		await showAirport(u, 'KYKM');
		await showPage(u, 'APT', 5);
		await u.ticks(8);
	},
	fields: [
		{id: 'ident', find: {re: /KYKM/, area: 'P', row: 0}},
		{id: 'approach', find: {re: /APR .*\d/, area: 'P'}},
		{id: 'atis', find: {re: /ATIS .*\d/, area: 'P'}},
		{id: 'clearance', find: {re: /CLR .*\d/, area: 'P'}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
