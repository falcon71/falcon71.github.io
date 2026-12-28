import {defineScreen} from '../../../generator/api.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../shared/status-column.ts';
import {GROUND_BOOT, loadGromo4} from '../states.ts';

defineScreen(import.meta.url, {
	title: 'FPL 0 with the DME arc of GROMO4',
	boot: GROUND_BOOT,
	steps: loadGromo4,
	fields: [
		{id: 'header', find: {re: /\u250C ?GROMO4-SID/, area: 'P'}},
		{id: 'arc-waypoint', find: {re: /\u2514 ?2 GROMO/, area: 'P'}},
		{id: 'end-fix', find: {re: /3 OHKAR/, area: 'P'}},
		{id: 'papps', find: {re: /4\.PAPPS/, area: 'P'}},
		{id: 'values', find: [{re: /\S+$/, area: 'P', row: 1}, {re: /\S+$/, area: 'P', row: 2}, {re: /\S+$/, area: 'P', row: 3}]},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
