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
		// From the header in the top row, where the cursor comes on, down to the DME arc waypoint
		u.panel.outer(1);
		await u.ticks(4);
		u.panel.clr();
		await u.ticks(8);
	},
	fields: [
		{id: 'header', find: {re: /\u2502 ?VOR\/D +27 +KYKM/, area: 'P'}},
		{id: 'move', find: {re: /\u2514 ?2 MOVE\?/, area: 'P'}},
		{id: 'end-fix', find: {re: /3 FAYCE/, area: 'P'}},
		{id: 'last', find: {re: /8:KYKM/, area: 'P'}},
		{id: 'values', find: [{re: /\d+$/, area: 'P', row: 1}, {re: /\d+$/, area: 'P', row: 2}, {re: /\d+$/, area: 'P', row: 3}]},
		DIS,
		ACTIVE,
		PROMPT,
		MODE,
		CRSR,
	],
});
