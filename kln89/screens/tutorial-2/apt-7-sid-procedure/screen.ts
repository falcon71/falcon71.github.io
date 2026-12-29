import {defineScreen} from '../../../generator/api.ts';
import {ACTIVE, CRSR, DIS, MODE, PROMPT} from '../../shared/status-column.ts';
import {cursorOnYkm7, tut2Boot} from '../../shared/tut2.ts';

defineScreen(import.meta.url, {
	title: 'APT 7 of KYKM with the cursor on YKM7',
	boot: tut2Boot,
	steps: cursorOnYkm7,
	fields: [
		{id: 'ident', find: {re: /KYKM/, area: 'P', row: 0}},
		{id: 'title', find: {re: /SID/, area: 'P', row: 0}},
		{id: 'gromo4', find: {re: /1 GROMO4/, area: 'P'}},
		{id: 'wenas7', find: {re: /2 WENAS7/, area: 'P'}},
		{id: 'ykm7', find: {re: /3 YKM7/, area: 'P'}},
		DIS,
		ACTIVE,
		PROMPT,
		MODE,
		CRSR,
	],
});
