import {defineScreen, showPage} from '../../../generator/api.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../shared/status-column.ts';
import {EN_ROUTE_BOOT, movedOnNav4} from '../states.ts';

defineScreen(import.meta.url, {
	title: 'FPL 0 after the DME arc waypoint was moved',
	boot: EN_ROUTE_BOOT,
	steps: async u => {
		await movedOnNav4(u);
		await showPage(u, 'FPL', 0);
		await u.ticks(8);
	},
	fields: [
		{id: 'header', find: {re: /\u2502 ?VOR\/D +27 +KYKM/, area: 'P'}},
		{id: 'arc-waypoint', find: {re: /\u2514 ?2 D\d{3}Mi/, area: 'P'}},
		{id: 'end-fix', find: {re: /3 FAYCE/, area: 'P'}},
		{id: 'last', find: {re: /\d:KYKM/, area: 'P'}},
		{id: 'values', find: [{re: /\S+$/, area: 'P', row: 1}, {re: /\S+$/, area: 'P', row: 2}, {re: /\S+$/, area: 'P', row: 3}]},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
