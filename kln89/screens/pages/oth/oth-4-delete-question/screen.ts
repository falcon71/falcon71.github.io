import {defineScreen, showPage} from '../../../../generator/api.ts';
import {HOME, storeFour} from '../../../shared/user-waypoints.ts';
import {ACTIVE, CRSR, DIS, MODE, PROMPT} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'OTH 4 with the question to delete a user waypoint',
	boot: {position: HOME},
	steps: async u => {
		await storeFour(u);
		await showPage(u, 'OTH', 4);
		u.panel.crsr();
		u.panel.clr();
		await u.ticks(4);
	},
	fields: [
		{id: 'title', find: {re: /User Waypoints/, area: 'P'}},
		{id: 'question', find: {re: /Del +CAMP +\?/, area: 'P'}},
		{id: 'others', find: [{re: /FIXA/, area: 'P'}, {re: /HOLD +3/, area: 'P'}]},
		DIS,
		ACTIVE,
		PROMPT,
		MODE,
		CRSR,
	],
});
