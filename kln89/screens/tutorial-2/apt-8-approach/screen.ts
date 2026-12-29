import {defineScreen} from '../../../generator/api.ts';
import {ACTIVE, CRSR, DIS, MODE, PROMPT} from '../../shared/status-column.ts';
import {cursorOnRnav32l, tut2Boot} from '../../shared/tut2.ts';

defineScreen(import.meta.url, {
	title: 'APT 8 of KBFI with the cursor on the RNAV approach to runway 32L',
	boot: tut2Boot,
	steps: cursorOnRnav32l,
	fields: [
		{id: 'ident', find: {re: /KBFI/, area: 'P', row: 0}},
		{id: 'title', find: {re: /IAP/, area: 'P', row: 0}},
		{id: 'rnav32l', find: {re: /1 RNAV +32L/, area: 'P'}},
		DIS,
		ACTIVE,
		PROMPT,
		MODE,
		CRSR,
	],
});
