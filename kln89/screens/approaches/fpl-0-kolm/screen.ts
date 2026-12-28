import {defineScreen} from '../../../generator/api.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../shared/status-column.ts';
import {BOOT, loadRnav17} from '../states.ts';

defineScreen(import.meta.url, {
	title: 'FPL 0 with the approach to KOLM',
	boot: BOOT,
	steps: async u => {
		await loadRnav17(u);
	},
	fields: [
		{id: 'header', find: {re: /\u250C ?RNAV +17 +KOLM/, area: 'P'}},
		{id: 'iaf', find: {re: /\u2514 ?2 CARROi/, area: 'P'}},
		{id: 'if', find: {re: /3 BOSTO/, area: 'P'}},
		{id: 'last', find: {re: /8:KOLM/, area: 'P'}},
		{id: 'values', find: [{re: /\d+$/, area: 'P', row: 1}, {re: /\d+$/, area: 'P', row: 2}, {re: /\d+$/, area: 'P', row: 3}]},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
