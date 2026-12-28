import {defineScreen} from '../../../../generator/api.ts';
import {aptBoot, rnav34lWaypoints} from '../../../shared/apt-7-8.ts';
import {PROMPT, DIS, ACTIVE, MODE, CRSR} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'APT 8: the waypoints of an approach',
	boot: aptBoot('KSEA'),
	steps: rnav34lWaypoints,
	fields: [
		{id: 'title', find: {re: /RNAV +34L +KSEA/, area: 'P', row: 0}},
		{id: 'sondr', find: {re: /1 SONDRi/, area: 'P'}},
		{id: 'lofal', find: {re: /7 LOFALh/, area: 'P'}},
		{id: 'load', find: {re: /ADD TO FPL 0\?/, area: 'P'}},
		PROMPT,
		DIS,
		ACTIVE,
		MODE,
		CRSR,
	],
});
