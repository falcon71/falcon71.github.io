import {defineScreen} from '../../../../generator/api.ts';
import {BOOT, flyAndShow} from '../states.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'A numbered flight plan of more waypoints than the page shows',
	boot: BOOT,
	steps: u => flyAndShow(u, 12),
	fields: [
		{id: 'top', find: {re: /Use\? Inverted\?/, area: 'P'}},
		{id: 'column', find: {re: />Dis/, area: 'P'}},
		{id: 'plan', find: [{re: /1:KPDX/, area: 'P'}, {re: /2:KHIO/, area: 'P'}]},
		{id: 'last', find: {re: /8:KSEA/, area: 'P'}},
		{id: 'values', find: [{re: /\S+$/, area: 'P', row: 2}, {re: /\S+$/, area: 'P', row: 3}]},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
