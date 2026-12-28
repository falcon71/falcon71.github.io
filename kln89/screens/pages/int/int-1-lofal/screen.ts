import {defineScreen, place, showPage, wait} from '../../../../generator/api.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'INT 1 of an intersection',
	boot: {position: place('KSEA')},
	steps: async u => {
		await showPage(u, 'INT', 1);
		u.panel.keyboard();
		u.panel.type('LOFAL');
		await u.ticks(4);
		u.panel.keyboard();
		u.panel.crsr();
		await u.ticks();
		await wait(2000);
	},
	fields: [
		{id: 'ident', find: {re: /LOFAL/, area: 'P', row: 0}},
		{id: 'lat', find: {re: /[NS] *\d+°[\d.]+'/, area: 'P'}},
		{id: 'lon', find: {re: /[EW] *\d+°[\d.]+'/, area: 'P'}},
		{id: 'bearing', find: {re: />.*nm/, area: 'P'}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
