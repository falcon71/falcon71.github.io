import {defineScreen, place, showPage} from '../../../../generator/api.ts';
import {showAirport} from '../../../shared/apt-pages.ts';
import {DIS, ACTIVE, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'APT 4 with the two longest runways',
	boot: {position: place('KSEA')},
	steps: async u => {
		await showAirport(u, 'KSEA');
		await showPage(u, 'APT', 4);
		await u.ticks(8);
	},
	fields: [
		{id: 'ident', find: {re: /KSEA/, area: 'P', row: 0}},
		{id: 'designations', find: [{re: /\d\d.\/\d\d./, area: 'P', row: 0}, {re: /\d\d.\/\d\d./, area: 'P', row: 2}]},
		{id: 'length', find: [{re: /\d+ft/, area: 'P', row: 1}, {re: /\d+ft/, area: 'P', row: 3}]},
		{id: 'surface', find: [{re: /HRD/, area: 'P', row: 1}, {re: /HRD/, area: 'P', row: 3}]},
		{id: 'lighting', find: [{re: /L(?= *$)/, area: 'P', row: 1}, {re: /L(?= *$)/, area: 'P', row: 3}]},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
