import {defineScreen} from '../../../../generator/api.ts';
import {aptBoot, apt8} from '../../../shared/apt-7-8.ts';
import {DIS, ACTIVE, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'APT 8 with the approaches of KSEA',
	boot: aptBoot('KSEA'),
	steps: u => apt8(u, 'KSEA'),
	fields: [
		{id: 'ident', find: {re: /KSEA +IAP/, area: 'P', row: 0}},
		{id: 'approaches', find: [{re: /1 RNAV +16C/, area: 'P'}, {re: /2 RNAV +16L/, area: 'P'}]},
		{id: 'last', find: {re: /6 RNAV +34R/, area: 'P'}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
