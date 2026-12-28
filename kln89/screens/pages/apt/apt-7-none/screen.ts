import {defineScreen} from '../../../../generator/api.ts';
import {aptBoot, apt7} from '../../../shared/apt-7-8.ts';
import {DIS, ACTIVE, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'APT 7 of an airport without SIDs and STARs',
	boot: aptBoot('KTIW'),
	steps: u => apt7(u, 'KTIW'),
	fields: [
		{id: 'ident', find: {re: /KTIW/, area: 'P', row: 0}},
		{id: 'none', find: [{area: 'P', row: 1}, {area: 'P', row: 2}, {area: 'P', row: 3}]},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
