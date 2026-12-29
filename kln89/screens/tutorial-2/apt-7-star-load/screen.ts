import {defineScreen} from '../../../generator/api.ts';
import {ACTIVE, CRSR, DIS, MODE, PROMPT} from '../../shared/status-column.ts';
import {cursorOnLoadStar, tut2Boot} from '../../shared/tut2.ts';

defineScreen(import.meta.url, {
	title: 'APT 7 with the waypoints of CHINS5 and the cursor on ADD TO FPL 0?',
	boot: tut2Boot,
	steps: cursorOnLoadStar,
	fields: [
		{id: 'title', find: {re: /CHINS5-STAR ?KBFI/, area: 'P', row: 0}},
		{id: 'ykm', find: {re: /Waypts 1 YKM/, area: 'P'}},
		{id: 'aubrn', find: {re: /5 AUBRN/, area: 'P'}},
		{id: 'load', find: {re: /ADD TO FPL 0\?/, area: 'P'}},
		DIS,
		ACTIVE,
		PROMPT,
		MODE,
		CRSR,
	],
});
