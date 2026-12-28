import {defineScreen} from '../../../../generator/api.ts';
import {BOOT, flyAndShow} from '../states.ts';
import {ACTIVE, CRSR, DIS, MODE, PROMPT} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'The question to activate a numbered flight plan',
	boot: BOOT,
	steps: async u => {
		await flyAndShow(u, 1);
		u.panel.crsr();
		await u.ticks();
	},
	fields: [
		{id: 'use', find: {re: /Use\?/, area: 'P'}},
		{id: 'invert', find: {re: /Inverted\?/, area: 'P'}},
		{id: 'column', find: {re: />Dis/, area: 'P'}},
		{id: 'plan', find: [{re: /1:KPDX/, area: 'P'}, {re: /2:KOLM/, area: 'P'}, {re: /3:KSEA/, area: 'P'}]},
		{id: 'values', find: [{re: /\d+$/, area: 'P', row: 2}, {re: /\d+$/, area: 'P', row: 3}]},
		DIS,
		ACTIVE,
		PROMPT,
		MODE,
		CRSR,
	],
});
