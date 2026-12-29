import {defineScreen} from '../../../generator/api.ts';
import {ACTIVE, CRSR, DIS, MODE, PROMPT} from '../../shared/status-column.ts';
import {cursorOnLoadApproach, tut2Boot} from '../../shared/tut2.ts';

defineScreen(import.meta.url, {
	title: 'APT 8 with the waypoints of the approach and the cursor on ADD TO FPL 0?',
	boot: tut2Boot,
	steps: cursorOnLoadApproach,
	fields: [
		{id: 'title', find: {re: /RNAV +32L +KBFI/, area: 'P', row: 0}},
		{id: 'humpp', find: {re: /1 HUMPPi/, area: 'P'}},
		{id: 'lofal', find: {re: /8 LOFALh/, area: 'P'}},
		{id: 'load', find: {re: /ADD TO FPL 0\?/, area: 'P'}},
		DIS,
		ACTIVE,
		PROMPT,
		MODE,
		CRSR,
	],
});
