import {defineScreen, place, showPage} from '../../../generator/api.ts';
import {ACTIVE, CRSR, DIS, MODE} from '../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'A new flight plan with two waypoints',
	boot: {position: place('KPDX')},
	steps: async u => {
		await showPage(u, 'FPL', 1);
		u.panel.crsr();
		for (const ident of ['KPDX', 'KOLM']) {
			u.panel.keyboard();
			u.panel.type(ident);
			await u.ticks(4);
			u.panel.keyboard();
			u.panel.ent();
			await u.ticks(4);
			u.panel.ent();
			await u.ticks(4);
		}
	},
	fields: [
		{id: 'use', find: {re: /Use\? Inverted\?/, area: 'P'}},
		{id: 'wpts', find: [{re: /1:KPDX/, area: 'P'}, {re: /2:KOLM/, area: 'P'}]},
		{id: 'column', find: {re: />Dis/, area: 'P'}},
		{id: 'blank', find: {re: /3:_____/, area: 'P'}},
		{id: 'values', find: {re: /\d+$/, area: 'P', row: 2}},
		DIS,
		ACTIVE,
		MODE,
		CRSR,
	],
});
