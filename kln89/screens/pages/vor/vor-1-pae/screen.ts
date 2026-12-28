import {defineScreen, place, showPage, wait} from '../../../../generator/api.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'VOR 1 of a VOR',
	boot: {position: place('KSEA')},
	steps: async u => {
		await showPage(u, 'VOR', 1);
		u.panel.keyboard();
		u.panel.type('PAE');
		await u.ticks(4);
		u.panel.keyboard();
		u.panel.crsr();
		await u.ticks();
		await wait(2000);
	},
	fields: [
		{id: 'ident', find: {re: /PAE(?=  )/, area: 'P', row: 0}},
		{id: 'freq', find: {re: /\d+\.\d\d/, area: 'P', row: 0}},
		{id: 'name', find: {area: 'P', row: 1}},
		{id: 'pos', find: [{re: /[NS] *\d+°[\d.]+'/, area: 'P'}, {re: /[EW] *\d+°[\d.]+'/, area: 'P'}]},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
