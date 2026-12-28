import {defineScreen} from '../../../../generator/api.ts';
import {BOOT, flyAndShow} from '../states.ts';
import {ACTIVE, CRSR, DIS, MODE, PROMPT} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'FPL 0 with a new waypoint being entered',
	boot: BOOT,
	steps: async u => {
		await flyAndShow(u, 0);
		u.panel.crsr();
		// From the title of the column to the second waypoint, then one step of the inner knob opens an entry in front of it
		u.panel.outer(1);
		u.panel.inner(1);
		await u.ticks();
	},
	fields: [
		{id: 'first', find: {re: /\u250C ?1:KPDX/, area: 'P'}},
		{id: 'entry', find: {re: /2:\S+/, area: 'P'}},
		{id: 'rest', find: [{re: /3:KOLM/, area: 'P'}, {re: /4:KSEA/, area: 'P'}]},
		{id: 'column', find: {re: />Dis/, area: 'P'}},
		{id: 'values', find: [{re: /\S+$/, area: 'P', row: 1}, {re: /\S+$/, area: 'P', row: 2}, {re: /\S+$/, area: 'P', row: 3}]},
		DIS,
		ACTIVE,
		PROMPT,
		MODE,
		CRSR,
	],
});
