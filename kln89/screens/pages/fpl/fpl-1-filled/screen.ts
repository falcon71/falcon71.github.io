import {defineScreen} from '../../../../generator/api.ts';
import {BOOT, flyAndShow} from '../states.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'A numbered flight plan',
	boot: BOOT,
	steps: u => flyAndShow(u, 1),
	fields: [
		{id: 'top', find: {re: /Use\? Inverted\?/, area: 'P'}},
		{id: 'column', find: {re: />Dis/, area: 'P'}},
		{id: 'plan', find: [{re: /1:KPDX/, area: 'P'}, {re: /2:KOLM/, area: 'P'}, {re: /3:KSEA/, area: 'P'}]},
		{id: 'values', find: [{re: /\d+$/, area: 'P', row: 2}, {re: /\d+$/, area: 'P', row: 3}]},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
