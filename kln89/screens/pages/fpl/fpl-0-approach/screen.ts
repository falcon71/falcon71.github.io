import {defineScreen} from '../../../../generator/api.ts';
import {loadProcedures, PROCEDURES_BOOT, turn} from '../states.ts';
import {ACTIVE, CRSR, DIS, MODE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'FPL 0 with the cursor in an approach',
	boot: PROCEDURES_BOOT,
	steps: async u => {
		await loadProcedures(u);
		u.panel.crsr();
		await u.ticks(4);
		await turn(u, 30);
		// Up to the header of the approach, then one row down
		await turn(u, -11);
		await turn(u, 1);
	},
	fields: [
		{id: 'header', find: {re: /R?NAV +32L +KBFI/, area: 'P'}},
		{id: 'wpt', find: {re: /13 ARVADi/, area: 'P'}},
		{id: 'next', find: {re: /14 ATULY/, area: 'P'}},
		{id: 'last', find: {re: /21:KBFI/, area: 'P'}},
		{id: 'values', find: [{re: /\S+$/, area: 'P', row: 1}, {re: /\S+$/, area: 'P', row: 2}, {re: /\S+$/, area: 'P', row: 3}]},
		DIS,
		ACTIVE,
		MODE,
		CRSR,
	],
});
