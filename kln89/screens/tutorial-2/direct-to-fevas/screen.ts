import {defineScreen} from '../../../generator/api.ts';
import {ACTIVE, CRSR, DIS, MODE, PROMPT} from '../../shared/status-column.ts';
import {directToFevas, tut2MapBoot} from '../../shared/tut2.ts';

defineScreen(import.meta.url, {
	title: 'The Direct To page offering FEVAS, the first waypoint of the missed approach',
	boot: tut2MapBoot,
	steps: directToFevas,
	fields: [
		{id: 'title', find: {re: /DIRECT TO:/, area: 'P', row: 0}},
		{id: 'ident', find: {re: /FEVAS/, area: 'P', row: 2}},
		DIS,
		ACTIVE,
		PROMPT,
		MODE,
		CRSR,
	],
});
