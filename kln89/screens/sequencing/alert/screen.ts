import {defineScreen, showPage} from '../../../generator/api.ts';
import {BOOT, inAlert} from '../../shared/olm-turn.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'FPL 0 during the waypoint alert before KOLM',
	boot: BOOT,
	steps: async u => {
		await inAlert(u);
		await showPage(u, 'FPL', 0);
	},
	fields: [
		{id: 'column', find: {re: />Dis/, area: 'P'}},
		{id: 'plan', find: [{re: /\S 1:KPDX/, area: 'P'}, {re: /\S 2:KOLM/, area: 'P'}, {re: /3:KSEA/, area: 'P'}, {re: /4:_____/, area: 'P'}]},
		{id: 'values', find: [{re: /\d+$/, area: 'P', row: 1}, {re: /\d+$/, area: 'P', row: 2}]},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
