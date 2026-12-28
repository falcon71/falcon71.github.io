import {defineScreen} from '../../../../generator/api.ts';
import {BOOT, flyAndShow} from '../states.ts';
import {ACTIVE, CRSR, DIS, MODE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'FPL 0 with the cursor on',
	boot: BOOT,
	steps: async u => {
		await flyAndShow(u, 0);
		u.panel.crsr();
		await u.ticks();
	},
	fields: [
		{id: 'column', find: {re: />Dis/, area: 'P'}},
		{id: 'from', find: {re: /\u250C ?1:KPDX/, area: 'P'}},
		{id: 'to', find: {re: /\u2514 ?2:KOLM/, area: 'P'}},
		{id: 'wpt', find: {re: /3:KSEA/, area: 'P'}},
		{id: 'blank', find: {re: /4:_____/, area: 'P'}},
		{id: 'values', find: [{re: /\S+$/, area: 'P', row: 1}, {re: /\S+$/, area: 'P', row: 2}]},
		DIS,
		ACTIVE,
		MODE,
		CRSR,
	],
});
