import {defineScreen, showPage} from '../../../../generator/api.ts';
import {HOME, storeFour} from '../../../shared/user-waypoints.ts';
import {ACTIVE, DIS} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'OTH 4 refusing to delete a user waypoint of a flight plan',
	boot: {position: HOME},
	steps: async u => {
		await storeFour(u);
		await showPage(u, 'OTH', 4);
		u.panel.crsr();
		u.panel.outer(2);
		u.panel.clr();
		await u.ticks(4);
	},
	fields: [
		{id: 'title', find: {re: /User Waypoints/, area: 'P'}},
		{id: 'waypoints', find: [{re: /CAMP/, area: 'P'}, {re: /FIXA/, area: 'P'}, {re: /HOLD +3/, area: 'P'}]},
		{id: 'scratchpad', find: [{area: 'S', row: 2}, {area: 'S', row: 3}]},
		DIS,
		ACTIVE,
	],
});
