import {defineScreen} from '../../../generator/api.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../shared/status-column.ts';
import {enterRoute, tut2EmptyBoot} from '../../shared/tut2.ts';

defineScreen(import.meta.url, {
	title: 'FPL 0 with the route entered',
	boot: tut2EmptyBoot,
	steps: enterRoute,
	fields: [
		{id: 'from', find: {re: /\u250C ?1:KYKM/, area: 'P'}},
		{id: 'to', find: {re: /\u2514 ?2:TITON/, area: 'P'}},
		{id: 'next', find: {re: /3:CADED/, area: 'P'}},
		{id: 'last', find: {re: /5:KBFI/, area: 'P'}},
		{id: 'column', find: {re: />Dis/, area: 'P'}},
		{id: 'values', find: [{re: /\S+$/, area: 'P', row: 1}, {re: /\S+$/, area: 'P', row: 2}]},
		{id: 'total', find: {re: /\d+$/, area: 'P', row: 3}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
