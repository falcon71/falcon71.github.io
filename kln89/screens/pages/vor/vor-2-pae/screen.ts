import {defineScreen, place, showPage, wait} from '../../../../generator/api.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'VOR 2 of a VOR',
	boot: {position: place('KSEA')},
	steps: async u => {
		await showPage(u, 'VOR', 1);
		u.panel.keyboard();
		u.panel.type('PAE');
		await u.ticks(4);
		u.panel.keyboard();
		u.panel.crsr();
		await u.ticks();
		await showPage(u, 'VOR', 2);
		await wait(2000);
	},
	fields: [
		{id: 'ident', find: {re: /PAE/, area: 'P', row: 0}},
		{id: 'magvar', find: {re: /Mag Var +[EW] *\d+°/, area: 'P'}},
		{id: 'bearing', find: {re: />.*nm/, area: 'P'}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
