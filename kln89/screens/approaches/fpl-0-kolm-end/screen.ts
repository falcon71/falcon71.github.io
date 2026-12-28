import {defineScreen, showPage} from '../../../generator/api.ts';
import {ACTIVE, CRSR, DIS, MODE} from '../../shared/status-column.ts';
import {BOOT, loadRnav17} from '../states.ts';

defineScreen(import.meta.url, {
	title: 'FPL 0 at the end of the approach to KOLM',
	boot: BOOT,
	steps: async u => {
		await loadRnav17(u);
		await showPage(u, 'FPL', 0);
		u.panel.crsr();
		await u.ticks(4);
		// Up to the first waypoint, then down over the title of the column, the header, CARRO, BOSTO, OPOYU and RW17 to CORER
		u.panel.outer(-20);
		await u.ticks(4);
		u.panel.outer(7);
		await u.ticks(4);
	},
	fields: [
		{id: 'map', find: {re: /5 RW17m/, area: 'P'}},
		{id: 'fence', find: {re: /\*NO WPT SEQ/, area: 'P'}},
		{id: 'missed', find: {re: /6 CORER/, area: 'P'}},
		{id: 'last', find: {re: /8:KOLM/, area: 'P'}},
		{id: 'column', find: {re: />Dis/, area: 'P'}},
		{id: 'values', find: [{re: /\d+$/, area: 'P', row: 2}, {re: /\d+$/, area: 'P', row: 3}]},
		DIS,
		ACTIVE,
		MODE,
		CRSR,
	],
});
