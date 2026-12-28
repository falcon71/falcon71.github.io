import {defineScreen} from '../../../../generator/api.ts';
import {aptBoot, cursorOnBangr9} from '../../../shared/apt-7-8.ts';
import {PROMPT, DIS, ACTIVE, MODE, CRSR} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'APT 7 with the SIDs of KSEA',
	boot: aptBoot('KSEA'),
	steps: cursorOnBangr9,
	fields: [
		{id: 'ident', find: {re: /KSEA/, area: 'P', row: 0}},
		{id: 'heading', find: {re: /SID/, area: 'P', row: 0}},
		{id: 'bangr9', find: {re: /1 BANGR9/, area: 'P'}},
		{id: 'sids', find: {re: /2 ELMAA5/, area: 'P'}},
		{id: 'last', find: {re: /8 SUMMA2/, area: 'P'}},
		PROMPT,
		DIS,
		ACTIVE,
		MODE,
		CRSR,
	],
});
