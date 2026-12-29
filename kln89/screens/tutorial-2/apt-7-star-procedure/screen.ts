import {defineScreen} from '../../../generator/api.ts';
import {ACTIVE, CRSR, DIS, MODE, PROMPT} from '../../shared/status-column.ts';
import {cursorOnChins5, tut2Boot} from '../../shared/tut2.ts';

defineScreen(import.meta.url, {
	title: 'APT 7 of KBFI with the cursor on CHINS5',
	boot: tut2Boot,
	steps: cursorOnChins5,
	fields: [
		{id: 'ident', find: {re: /KBFI/, area: 'P', row: 0}},
		{id: 'title', find: {re: /STAR/, area: 'P', row: 0}},
		{id: 'chins5', find: {re: /1 CHINS5/, area: 'P'}},
		{id: 'olm2', find: {re: /2 OLM2/, area: 'P'}},
		{id: 'skyko1', find: {re: /3 SKYKO1/, area: 'P'}},
		DIS,
		ACTIVE,
		PROMPT,
		MODE,
		CRSR,
	],
});
