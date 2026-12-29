import {defineScreen} from '../../../generator/api.ts';
import {ACTIVE, CRSR, DIS, MODE, PROMPT} from '../../shared/status-column.ts';
import {cursorOnSidHeader, PROCEDURES_BOOT} from '../states.ts';

defineScreen(import.meta.url, {
	title: 'FPL 0 with the question to delete a SID',
	boot: PROCEDURES_BOOT,
	steps: async u => {
		await cursorOnSidHeader(u);
		u.panel.clr();
		await u.ticks(4);
	},
	fields: [
		{id: 'plan', find: [{re: /\u2514 ?2\.CAVOB/, area: 'P'}, {re: /3\.RENBE/, area: 'P'}, {re: /8:KBFI/, area: 'P'}]},
		{id: 'delete', find: {re: /\u2502 ?DELETE SID\?/, area: 'P'}},
		{id: 'values', find: [{re: /\S+$/, area: 'P', row: 1}, {re: /\S+$/, area: 'P', row: 2}, {re: /\S+$/, area: 'P', row: 3}]},
		DIS,
		ACTIVE,
		PROMPT,
		MODE,
		CRSR,
	],
});
