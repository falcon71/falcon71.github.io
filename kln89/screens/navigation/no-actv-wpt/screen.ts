import {defineScreen, place} from '../../../generator/api.ts';
import {DIS} from '../../shared/status-column.ts';

// Flight plan 0 is empty and there is no direct-to
defineScreen(import.meta.url, {
	title: 'OBS mode selected without an active waypoint',
	boot: {position: place('KSEA')},
	steps: async u => {
		u.panel.obs();
		await u.ticks();
	},
	fields: [
		{id: 'scratchpad', find: [{area: 'S', row: 2}, {area: 'S', row: 3}]},
		{id: 'cdi', find: {area: 'P', row: 1}},
		{id: 'tk', find: {re: /TK ---\u00B0/, area: 'P'}},
		{id: 'brg', find: {re: />---\u00B0To/, area: 'P'}},
		{id: 'ete', find: {re: /--:--/, area: 'P', row: 3}},
		DIS,
		{id: 'gs', find: {area: 'S', row: 1}},
	],
});
