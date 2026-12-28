import {defineScreen, place, showPage} from '../../../generator/api.ts';
import {ACTIVE, DIS, MODE, PAGE, PROMPT} from '../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'An airport waiting for approval on an FPL page',
	boot: {position: place('KPDX')},
	steps: async u => {
		await showPage(u, 'FPL', 1);
		u.panel.crsr();
		u.panel.keyboard();
		u.panel.type('KPDX');
		await u.ticks(4);
		u.panel.keyboard();
		u.panel.ent();
		await u.ticks(4);
	},
	fields: [
		{id: 'ident', find: {re: /KPDX/, area: 'P', row: 0}},
		{id: 'elevation', find: {re: /\d+ft/, area: 'P', row: 0}},
		{id: 'name', find: {area: 'P', row: 1}},
		{id: 'city', find: {area: 'P', row: 2}},
		{id: 'region', find: {area: 'P', row: 3}},
		DIS,
		ACTIVE,
		PROMPT,
		MODE,
		PAGE,
	],
});
