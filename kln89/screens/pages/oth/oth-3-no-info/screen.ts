import {defineScreen, place, showPage} from '../../../../generator/api.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';

// No flight plan and no direct-to: the page has no destination and no time to predict for
defineScreen(import.meta.url, {
	title: 'OTH 3, without a destination',
	boot: {position: place('KSEA')},
	steps: async u => {
		await showPage(u, 'OTH', 3);
		await u.ticks(4);
	},
	fields: [
		{id: 'dest', find: {re: /RAIM @Dest:/, area: 'P'}},
		{id: 'eta', find: {re: /ETA: +[\d:-]+/, area: 'P'}},
		{id: 'zone', find: {re: /UTC/, area: 'P'}},
		{id: 'result', find: [{area: 'P', row: 2}, {area: 'P', row: 3}]},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
