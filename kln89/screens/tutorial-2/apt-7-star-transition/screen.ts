import {defineScreen} from '../../../generator/api.ts';
import {ACTIVE, CRSR, DIS, MODE, PROMPT} from '../../shared/status-column.ts';
import {cursorOnYkmTransition, tut2Boot} from '../../shared/tut2.ts';

defineScreen(import.meta.url, {
	title: 'APT 7 with the transitions of CHINS5 and the cursor on YKM',
	boot: tut2Boot,
	steps: cursorOnYkmTransition,
	fields: [
		{id: 'title', find: {re: /CHINS5-STAR ?KBFI/, area: 'P', row: 0}},
		{id: 'transition', find: {re: /Trans/, area: 'P'}},
		{id: 'pdt', find: {re: /1 PDT/, area: 'P'}},
		{id: 'suned', find: {re: /2 SUNED/, area: 'P'}},
		{id: 'ykm', find: {re: /3 YKM/, area: 'P'}},
		DIS,
		ACTIVE,
		PROMPT,
		MODE,
		CRSR,
	],
});
