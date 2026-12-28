import {defineScreen} from '../../../generator/api.ts';
import {ACTIVE, CRSR, DIS, MODE, PROMPT} from '../../shared/status-column.ts';
import {EN_ROUTE_BOOT, vor27Waypoints} from '../states.ts';

defineScreen(import.meta.url, {
	title: 'The waypoints of the VOR/DME 27 approach of Yakima with the computed DME arc waypoint',
	boot: EN_ROUTE_BOOT,
	steps: async u => {
		await vor27Waypoints(u);
	},
	fields: [
		{id: 'title', find: {re: /VOR\/D +27 +KYKM/, area: 'P', row: 0}},
		{id: 'arc-waypoint', find: {re: /1 D187Mi/, area: 'P'}},
		{id: 'last', find: {re: /6 YKMh/, area: 'P'}},
		{id: 'load', find: {re: /ADD TO FPL 0\?/, area: 'P'}},
		PROMPT,
		DIS,
		ACTIVE,
		MODE,
		CRSR,
	],
});
