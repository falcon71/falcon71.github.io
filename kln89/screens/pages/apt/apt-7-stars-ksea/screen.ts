import {defineScreen} from '../../../../generator/api.ts';
import {aptBoot, starsOfKsea} from '../../../shared/apt-7-8.ts';
import {DIS, ACTIVE, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'APT 7 with the STARs of KSEA',
	boot: aptBoot('KSEA'),
	steps: starsOfKsea,
	fields: [
		{id: 'ident', find: {re: /KSEA/, area: 'P', row: 0}},
		{id: 'heading', find: {re: /STAR/, area: 'P', row: 0}},
		{id: 'stars', find: [{re: /1 CHINS5/, area: 'P'}, {re: /2 HAWKZ8/, area: 'P'}]},
		{id: 'last', find: {re: /5 SKYKO1/, area: 'P'}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
