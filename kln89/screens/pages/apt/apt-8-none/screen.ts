import {defineScreen} from '../../../../generator/api.ts';
import {aptBoot, apt8} from '../../../shared/apt-7-8.ts';
import {DIS, ACTIVE, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'APT 8 of an airport without approaches',
	boot: aptBoot('2S1'),
	steps: u => apt8(u, '2S1'),
	fields: [
		{id: 'ident', find: {re: /2S1 +IAP/, area: 'P', row: 0}},
		{id: 'none', find: [{area: 'P', row: 1}, {area: 'P', row: 2}, {area: 'P', row: 3}]},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
