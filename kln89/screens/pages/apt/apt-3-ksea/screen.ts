import {defineScreen, place, showPage, wait} from '../../../../generator/api.ts';
import {answerTimezone} from '../../../../../vendor/kln89/klncore/testing/sim/timezone';
import {showAirport} from '../../../shared/apt-pages.ts';
import {DIS, ACTIVE, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'APT 3 page',
	boot: {position: place('KSEA')},
	steps: async u => {
		// The simulator answers with the time zone of KSEA: 8 hours behind UTC, with daylight time from April to October
		answerTimezone(-8, [3, 4, 5, 6, 7, 8, 9]);
		await showAirport(u, 'KSEA');
		await showPage(u, 'APT', 3);
		await wait(2000);
	},
	fields: [
		{id: 'ident', find: {re: /KSEA/, area: 'P', row: 0}},
		{id: 'class', find: {re: /CL B/, area: 'P', row: 0}},
		{id: 'zone', find: {area: 'P', row: 1}},
		{id: 'approach', find: {re: /ILS/, area: 'P', row: 3}},
		{id: 'gps', find: {re: /GPS/, area: 'P', row: 3}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
