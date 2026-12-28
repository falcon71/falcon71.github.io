import {defineScreen} from '../../../../generator/api.ts';
import {aptBoot, bangr9Transitions} from '../../../shared/apt-7-8.ts';
import {PROMPT, DIS, ACTIVE, MODE, CRSR} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'APT 7: choosing the transition of a SID',
	boot: aptBoot('KSEA'),
	steps: bangr9Transitions,
	fields: [
		{id: 'title', find: {re: /BANGR9-SID +KSEA/, area: 'P', row: 0}},
		{id: 'heading', find: {re: /Trans/, area: 'P'}},
		{id: 'arrie', find: {re: /1 ARRIE/, area: 'P'}},
		{id: 'pangl', find: {re: /2 PANGL/, area: 'P'}},
		PROMPT,
		DIS,
		ACTIVE,
		MODE,
		CRSR,
	],
});
