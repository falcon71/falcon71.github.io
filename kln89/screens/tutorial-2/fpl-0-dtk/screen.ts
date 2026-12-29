import {defineScreen} from '../../../generator/api.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../shared/status-column.ts';
import {dtkColumn, tut2Boot} from '../../shared/tut2.ts';

defineScreen(import.meta.url, {
	title: 'FPL 0 complete, with the desired tracks beside the waypoints',
	boot: tut2Boot,
	steps: dtkColumn,
	fields: [
		{id: 'to', find: {re: /\u2514 ?2\.YKM/, area: 'P'}},
		{id: 'titon', find: {re: /3\.TITON/, area: 'P'}},
		{id: 'caded', find: {re: /4:CADED/, area: 'P'}},
		{id: 'last', find: {re: /15:KBFI/, area: 'P'}},
		{id: 'column', find: {re: />Dtk/, area: 'P'}},
		{id: 'values', find: [{re: /\S+$/, area: 'P', row: 1}, {re: /\S+$/, area: 'P', row: 2}, {re: /\S+$/, area: 'P', row: 3}]},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
