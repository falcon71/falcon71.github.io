import {defineScreen} from '../../../../generator/api.ts';
import {aptBoot, rnav34lIafs} from '../../../shared/apt-7-8.ts';
import {PROMPT, DIS, ACTIVE, MODE, CRSR} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'APT 8: choosing the IAF of an approach',
	boot: aptBoot('KSEA'),
	steps: rnav34lIafs,
	fields: [
		{id: 'title', find: {re: /RNAV +34L +KSEA/, area: 'P', row: 0}},
		{id: 'label', find: {re: /IAF/, area: 'P', row: 1}},
		{id: 'cidug', find: {re: /1 CIDUG/, area: 'P'}},
		{id: 'sondr', find: {re: /2 SONDR/, area: 'P'}},
		PROMPT,
		DIS,
		ACTIVE,
		MODE,
		CRSR,
	],
});
