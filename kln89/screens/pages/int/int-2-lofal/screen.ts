import {defineScreen, place, showPage, wait} from '../../../../generator/api.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'INT 2 of an intersection',
	boot: {position: place('KSEA')},
	steps: async u => {
		await showPage(u, 'INT', 1);
		u.panel.keyboard();
		u.panel.type('LOFAL');
		await u.ticks(4);
		u.panel.keyboard();
		u.panel.crsr();
		await u.ticks();
		await showPage(u, 'INT', 2);
		await wait(9000);
	},
	fields: [
		{id: 'ident', find: {re: /LOFAL/, area: 'P', row: 0}},
		{id: 'ref', find: {re: /Ref: +PAE/, area: 'P'}},
		{id: 'rad', find: {re: /Rad: +[\d.]+°/, area: 'P'}},
		{id: 'dist', find: {re: /Dis: +[\d.]+nm/, area: 'P'}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
