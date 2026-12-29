import {defineScreen} from '../../../generator/api.ts';
import {ACTIVE, CRSR, DIS, MODE, PROMPT} from '../../shared/status-column.ts';
import {directToYkmPage, tut2Boot} from '../../shared/tut2.ts';

defineScreen(import.meta.url, {
	title: 'The Direct To page offering YKM, the active waypoint',
	boot: tut2Boot,
	steps: directToYkmPage,
	fields: [
		{id: 'title', find: {re: /DIRECT TO:/, area: 'P', row: 0}},
		{id: 'ident', find: {re: /YKM/, area: 'P', row: 2}},
		DIS,
		ACTIVE,
		PROMPT,
		MODE,
		CRSR,
	],
});
