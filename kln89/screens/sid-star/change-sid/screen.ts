import {defineScreen} from '../../../generator/api.ts';
import {ACTIVE, CRSR, DIS, MODE, PROMPT} from '../../shared/status-column.ts';
import {cursorOnSidHeader, PROCEDURES_BOOT} from '../states.ts';

defineScreen(import.meta.url, {
	title: 'FPL 0 with the cursor on the header of a SID',
	boot: PROCEDURES_BOOT,
	steps: cursorOnSidHeader,
	fields: [
		{id: 'column', find: {re: />Dis/, area: 'P'}},
		{id: 'plan', find: [{re: /\u250C ?1:KSEA/, area: 'P'}, {re: /\u2514 ?2\.CAVOB/, area: 'P'}, {re: /8:KBFI/, area: 'P'}]},
		{id: 'change', find: {re: /CHANGE SID\?/, area: 'P'}},
		{id: 'values', find: [{re: /\S+$/, area: 'P', row: 2}, {re: /\S+$/, area: 'P', row: 3}]},
		DIS,
		ACTIVE,
		PROMPT,
		MODE,
		CRSR,
	],
});
