import {defineScreen, showPage} from '../../../generator/api.ts';
import {ACTIVE, CRSR, DIS, MODE, PROMPT} from '../../shared/status-column.ts';
import {EN_ROUTE_BOOT, onVector} from '../states.ts';

defineScreen(import.meta.url, {
	title: 'MOVE? on the DME arc waypoint in FPL 0',
	boot: EN_ROUTE_BOOT,
	steps: async u => {
		await onVector(u);
		await showPage(u, 'FPL', 0);
		await u.ticks(4);
		u.panel.crsr();
		await u.ticks(4);
		// From the title of the column up to the first row, then down to the DME arc waypoint
		u.panel.outer(-20);
		await u.ticks(4);
		u.panel.outer(3);
		await u.ticks(4);
		u.panel.clr();
		await u.ticks(8);
	},
	fields: [
		{id: 'from', find: {re: /1:KDLS/, area: 'P'}},
		{id: 'header', find: {re: /VOR\/D +27 +KYKM/, area: 'P'}},
		{id: 'move', find: {re: /2 MOVE\?/, area: 'P'}},
		{id: 'last', find: {re: /8:KYKM/, area: 'P'}},
		{id: 'column', find: {re: />Dis/, area: 'P'}},
		{id: 'values', find: [{re: /\d+$/, area: 'P', row: 2}, {re: /\d+$/, area: 'P', row: 3}]},
		DIS,
		ACTIVE,
		PROMPT,
		MODE,
		CRSR,
	],
});
