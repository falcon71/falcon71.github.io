import {defineScreen} from '../../../../generator/api.ts';
import {aptBoot, rnav34lWaypointsScrolled} from '../../../shared/apt-7-8.ts';
import {DIS, ACTIVE, MODE, CRSR} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'APT 8: the cursor in the waypoints of an approach',
	boot: aptBoot('KSEA'),
	steps: rnav34lWaypointsScrolled,
	fields: [
		{id: 'title', find: {re: /RNAV +34L +KSEA/, area: 'P', row: 0}},
		{id: 'rw34l', find: {re: /6 RW34Lm/, area: 'P'}},
		{id: 'lofal', find: {re: /7 LOFALh/, area: 'P'}},
		{id: 'load', find: {re: /ADD TO FPL 0\?/, area: 'P'}},
		DIS,
		ACTIVE,
		MODE,
		CRSR,
	],
});
