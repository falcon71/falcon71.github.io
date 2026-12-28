import {defineScreen} from '../../../../generator/api.ts';
import {BOOT, flyWithColumn} from '../states.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'FPL 0 with the estimated time of arrival',
	boot: BOOT,
	steps: u => flyWithColumn(u, 2),
	fields: [
		{id: 'from', find: {re: /\u250C ?1:KPDX/, area: 'P'}},
		{id: 'to', find: {re: /\u2514 ?2:KOLM/, area: 'P'}},
		{id: 'wpt', find: {re: /3:KSEA/, area: 'P'}},
		{id: 'blank', find: {re: /4:_____/, area: 'P'}},
		{id: 'column', find: {re: />UTC/, area: 'P'}},
		{id: 'values', find: [{re: /\S+$/, area: 'P', row: 1}, {re: /\S+$/, area: 'P', row: 2}]},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
