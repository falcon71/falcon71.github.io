import {defineScreen} from '../../../../generator/api.ts';
import {aptBoot, bangr9AddQuestion} from '../../../shared/apt-7-8.ts';
import {PROMPT, DIS, ACTIVE, MODE, CRSR} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'APT 7: adding the airport and the SID to FPL 0',
	boot: aptBoot('KSEA'),
	steps: bangr9AddQuestion,
	fields: [
		{id: 'title', find: {re: /BANGR9-SID +KSEA/, area: 'P', row: 0}},
		{id: 'question', find: [{area: 'P', row: 1}, {area: 'P', row: 2}]},
		{id: 'approve', find: {re: /APPROVE\?/, area: 'P'}},
		PROMPT,
		DIS,
		ACTIVE,
		MODE,
		CRSR,
	],
});
