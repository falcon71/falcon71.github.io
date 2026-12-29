import {defineScreen} from '../../../generator/api.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../shared/status-column.ts';
import {cleanUpDuplicates, tut2Boot} from '../../shared/tut2.ts';

defineScreen(import.meta.url, {
	title: 'FPL 0 complete, from the top',
	boot: tut2Boot,
	steps: cleanUpDuplicates,
	fields: [
		{id: 'header', find: {re: /\u2502 *YKM7-SID/, area: 'P'}},
		{id: 'to', find: {re: /\u2514 ?2\.YKM/, area: 'P'}},
		{id: 'titon', find: {re: /3\.TITON/, area: 'P'}},
		{id: 'last', find: {re: /15:KBFI/, area: 'P'}},
		{id: 'values', find: [{re: /\S+$/, area: 'P', row: 1}, {re: /\S+$/, area: 'P', row: 2}, {re: /\S+$/, area: 'P', row: 3}]},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
