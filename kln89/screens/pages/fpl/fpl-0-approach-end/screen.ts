import {defineScreen} from '../../../../generator/api.ts';
import {loadProcedures, PROCEDURES_BOOT, turn} from '../states.ts';
import {ACTIVE, CRSR, DIS, MODE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'FPL 0 with the cursor at the end of an approach',
	boot: PROCEDURES_BOOT,
	steps: async u => {
		await loadProcedures(u);
		u.panel.crsr();
		await u.ticks(4);
		await turn(u, 30);
		await turn(u, -6);
	},
	fields: [
		{id: 'map', find: {re: /17 RW32Lm/, area: 'P'}},
		{id: 'noseq', find: {re: /\*NO WPT SEQ/, area: 'P'}},
		{id: 'missed', find: {re: /18 \S+/, area: 'P'}},
		{id: 'last', find: {re: /21:KBFI/, area: 'P'}},
		{id: 'column', find: {re: />Dis/, area: 'P'}},
		{id: 'values', find: [{re: /\S+$/, area: 'P', row: 2}, {re: /\S+$/, area: 'P', row: 3}]},
		DIS,
		ACTIVE,
		MODE,
		CRSR,
	],
});
