import {defineScreen} from '../../../generator/api.ts';
import {ACTIVE, CRSR, DIS, MODE, PROMPT} from '../../shared/status-column.ts';
import {deleteQuestion, tut2Boot} from '../../shared/tut2.ts';

defineScreen(import.meta.url, {
	title: 'FPL 0 with the question to delete the last waypoint of the STAR',
	boot: tut2Boot,
	steps: deleteQuestion,
	fields: [
		{id: 'column', find: {re: />Dis/, area: 'P'}},
		{id: 'plan', find: [{re: /9\.RADDY/, area: 'P'}, {re: /10\.HUMPP/, area: 'P'}, {re: /20:KBFI/, area: 'P'}]},
		{id: 'question', find: {re: /Del AUBRN ?\?/, area: 'P'}},
		{id: 'values', find: [{re: /\S+$/, area: 'P', row: 1}, {re: /\S+$/, area: 'P', row: 2}, {re: /\S+$/, area: 'P', row: 3}]},
		DIS,
		ACTIVE,
		PROMPT,
		MODE,
		CRSR,
	],
});
