import {defineScreen, place} from '../../../../generator/api.ts';
import {DIS, GS, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'NAV 1 without an active waypoint',
	// FPL 0 is empty and there is no direct-to
	boot: {position: place('KSEA')},
	steps: async u => {
		await u.ticks(4);
	},
	fields: [
		{id: 'cdi', find: {area: 'P', row: 1}},
		{id: 'dtk', find: {re: /DTK ---\u00B0/, area: 'P'}},
		{id: 'tk', find: {re: /(?<= )TK ---\u00B0/, area: 'P'}},
		{id: 'brg', find: {re: />---\u00B0To/, area: 'P'}},
		{id: 'ete', find: {re: /--:--/, area: 'P', row: 3}},
		DIS,
		GS,
		MODE,
		PAGE,
	],
});
