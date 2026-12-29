import {defineScreen} from '../../../generator/api.ts';
import {ACTIVE, CRSR, DIS, MODE} from '../../shared/status-column.ts';
import {cleanUpDuplicates, cursorToEntry, tut2Boot} from '../../shared/tut2.ts';

defineScreen(import.meta.url, {
	title: 'FPL 0 complete, at the approach',
	boot: tut2Boot,
	steps: async u => {
		await cleanUpDuplicates(u);
		u.panel.crsr();
		await u.ticks(4);
		await cursorToEntry(u, '8 COVOG');
	},
	fields: [
		{id: 'header', find: {re: /RNAV +32L +KBFI/, area: 'P'}},
		{id: 'iaf', find: {re: /7 HUMPPi/, area: 'P'}},
		{id: 'covog', find: {re: /8 COVOG/, area: 'P'}},
		{id: 'last', find: {re: /15:KBFI/, area: 'P'}},
		{id: 'values', find: [{re: /\S+$/, area: 'P', row: 1}, {re: /\S+$/, area: 'P', row: 2}, {re: /\S+$/, area: 'P', row: 3}]},
		DIS,
		ACTIVE,
		MODE,
		CRSR,
	],
});
