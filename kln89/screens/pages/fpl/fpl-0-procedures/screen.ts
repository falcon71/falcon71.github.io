import {defineScreen} from '../../../../generator/api.ts';
import {loadProcedures, PROCEDURES_BOOT} from '../states.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'FPL 0 with a SID, a STAR and an approach',
	boot: PROCEDURES_BOOT,
	steps: loadProcedures,
	fields: [
		{id: 'header', find: {re: /\u2502 ?BANGR9-SID/, area: 'P'}},
		{id: 'to', find: {re: /\u2514 ?2\.CAVOB/, area: 'P'}},
		{id: 'next', find: {re: /3\.RENBE/, area: 'P'}},
		{id: 'last', find: {re: /21:KBFI/, area: 'P'}},
		{id: 'values', find: [{re: /\S+$/, area: 'P', row: 1}, {re: /\S+$/, area: 'P', row: 2}, {re: /\S+$/, area: 'P', row: 3}]},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
