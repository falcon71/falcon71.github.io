import {defineScreen} from '../../../generator/api.ts';
import {ACTIVE, CRSR, DIS, MODE, PROMPT} from '../../shared/status-column.ts';
import {BOOT, cursorOnHeader} from '../states.ts';

defineScreen(import.meta.url, {
	title: 'FPL 0: DELETE APPR? on the approach header',
	boot: BOOT,
	steps: async u => {
		await cursorOnHeader(u);
		u.panel.clr();
		await u.ticks(4);
	},
	fields: [
		{id: 'from', find: {re: /1:KSEA/, area: 'P'}},
		{id: 'delete', find: {re: /DELETE APPR\?/, area: 'P'}},
		{id: 'iaf', find: {re: /\u2514 ?2 CARROi/, area: 'P'}},
		{id: 'last', find: {re: /8:KOLM/, area: 'P'}},
		{id: 'column', find: {re: />Dis/, area: 'P'}},
		{id: 'values', find: [{re: /\d+$/, area: 'P', row: 2}, {re: /\d+$/, area: 'P', row: 3}]},
		DIS,
		ACTIVE,
		PROMPT,
		MODE,
		CRSR,
	],
});
