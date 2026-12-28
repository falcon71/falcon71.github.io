import {defineScreen} from '../../../../generator/api.ts';
import {BOOT, flyAndShow} from '../states.ts';
import {ACTIVE, CRSR, DIS, MODE, PROMPT} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'The question to delete FPL 0',
	boot: BOOT,
	steps: async u => {
		await flyAndShow(u, 0);
		u.panel.clr();
		await u.ticks();
	},
	fields: [
		{id: 'question', find: {re: /Delete FPL\?/, area: 'P'}},
		{id: 'column', find: {re: />Dis/, area: 'P'}},
		{id: 'plan', find: [{re: /\u250C ?1:KPDX/, area: 'P'}, {re: /\u2514 ?2:KOLM/, area: 'P'}, {re: /3:KSEA/, area: 'P'}]},
		{id: 'values', find: [{re: /\S+$/, area: 'P', row: 2}, {re: /\S+$/, area: 'P', row: 3}]},
		DIS,
		ACTIVE,
		PROMPT,
		MODE,
		CRSR,
	],
});
