import {defineScreen} from '../../../../generator/api.ts';
import {aptBoot, bangr9Runways} from '../../../shared/apt-7-8.ts';
import {PROMPT, DIS, ACTIVE, MODE, CRSR} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'APT 7: choosing the runway of a SID',
	boot: aptBoot('KSEA'),
	steps: bangr9Runways,
	fields: [
		{id: 'title', find: {re: /BANGR9-SID +KSEA/, area: 'P', row: 0}},
		{id: 'heading', find: {re: /Runway/, area: 'P'}},
		{id: 'runways', find: {re: /1 RW16C/, area: 'P'}},
		{id: 'rw16l', find: {re: /2 RW16L/, area: 'P'}},
		{id: 'last', find: {re: /6 RW34R/, area: 'P'}},
		PROMPT,
		DIS,
		ACTIVE,
		MODE,
		CRSR,
	],
});
