import {defineScreen} from '../../../generator/api.ts';
import {ACTIVE, CRSR, DIS, MODE} from '../../shared/status-column.ts';
import {cursorToEntry, loadStar, tut2Boot} from '../../shared/tut2.ts';

defineScreen(import.meta.url, {
	title: 'FPL 0 after loading CHINS5, with the cursor on CHINS',
	boot: tut2Boot,
	steps: async u => {
		await loadStar(u);
		u.panel.crsr();
		await u.ticks(4);
		await cursorToEntry(u, '8.CHINS');
	},
	fields: [
		{id: 'header', find: {re: /CHINS5-STAR/, area: 'P'}},
		{id: 'ykm', find: {re: /7\.YKM/, area: 'P'}},
		{id: 'chins-star', find: {re: /8\.CHINS/, area: 'P'}},
		{id: 'last', find: {re: /12:KBFI/, area: 'P'}},
		{id: 'values', find: [{re: /\S+$/, area: 'P', row: 1}, {re: /\S+$/, area: 'P', row: 2}, {re: /\S+$/, area: 'P', row: 3}]},
		DIS,
		ACTIVE,
		MODE,
		CRSR,
	],
});
