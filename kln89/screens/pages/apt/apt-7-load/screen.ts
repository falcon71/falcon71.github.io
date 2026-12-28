import {defineScreen} from '../../../../generator/api.ts';
import {aptBoot, bangr9Waypoints} from '../../../shared/apt-7-8.ts';
import {PROMPT, DIS, ACTIVE, MODE, CRSR} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'APT 7: the waypoints of a SID',
	boot: aptBoot('KSEA'),
	steps: bangr9Waypoints,
	fields: [
		{id: 'title', find: {re: /BANGR9-SID +KSEA/, area: 'P', row: 0}},
		{id: 'waypoints', find: {re: /Waypts 1 CAVOB/, area: 'P'}},
		{id: 'last', find: {re: /6 ARRIE/, area: 'P'}},
		{id: 'load', find: {re: /ADD TO FPL 0\?/, area: 'P'}},
		PROMPT,
		DIS,
		ACTIVE,
		MODE,
		CRSR,
	],
});
