import {defineScreen, place, showPage, wait} from '../../../../generator/api.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'NDB 2 of an NDB',
	boot: {position: place('KSEA')},
	steps: async u => {
		await showPage(u, 'NDB', 1);
		u.panel.keyboard();
		u.panel.type('FHR');
		await u.ticks(4);
		u.panel.keyboard();
		u.panel.crsr();
		await u.ticks();
		await showPage(u, 'NDB', 2);
		await wait(2000);
	},
	fields: [
		{id: 'ident', find: {re: /FHR/, area: 'P', row: 0}},
		{id: 'bearing', find: {re: />.*nm/, area: 'P'}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
