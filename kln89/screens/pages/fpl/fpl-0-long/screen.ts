import {defineScreen} from '../../../../generator/api.ts';
import {LONG_BOOT, flyLong} from '../states.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'FPL 0 with more waypoints than the page shows',
	boot: LONG_BOOT,
	steps: flyLong,
	fields: [
		{id: 'from', find: {re: /\u250C ?1:KPDX/, area: 'P'}},
		{id: 'to', find: {re: /\u2514 ?2:KHIO/, area: 'P'}},
		{id: 'next', find: {re: /3:KSLE/, area: 'P'}},
		{id: 'last', find: {re: /8:KSEA/, area: 'P'}},
		{id: 'column', find: {re: />Dis/, area: 'P'}},
		{id: 'values', find: [{re: /\S+$/, area: 'P', row: 1}, {re: /\S+$/, area: 'P', row: 2}]},
		{id: 'total', find: {re: /\d+$/, area: 'P', row: 3}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
