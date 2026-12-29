import {defineScreen} from '../../../generator/api.ts';
import {ACTIVE, CRSR, DIS, MODE, PROMPT} from '../../shared/status-column.ts';
import {cursorOnHumpp, tut2Boot} from '../../shared/tut2.ts';

defineScreen(import.meta.url, {
	title: 'APT 8 with the IAFs of the approach and the cursor on HUMPP',
	boot: tut2Boot,
	steps: cursorOnHumpp,
	fields: [
		{id: 'title', find: {re: /RNAV +32L +KBFI/, area: 'P', row: 0}},
		{id: 'iaf', find: {re: /IAF/, area: 'P', row: 1}},
		{id: 'arvad', find: {re: /1 ARVAD/, area: 'P'}},
		{id: 'humpp', find: {re: /2 HUMPP/, area: 'P'}},
		{id: 'woodi', find: {re: /3 WOODI/, area: 'P'}},
		DIS,
		ACTIVE,
		PROMPT,
		MODE,
		CRSR,
	],
});
