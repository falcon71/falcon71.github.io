import {defineScreen, showPage} from '../../../../generator/api.ts';
import {HOME, storeFour} from '../../../shared/user-waypoints.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'OTH 4, the list of user waypoints',
	boot: {position: HOME},
	steps: async u => {
		await storeFour(u);
		await showPage(u, 'OTH', 4);
		await u.ticks(4);
	},
	fields: [
		{id: 'title', find: {re: /User Waypoints/, area: 'P'}},
		{id: 'idents', find: [{re: /CAMP/, area: 'P'}, {re: /FIXA/, area: 'P'}, {re: /HOLD/, area: 'P'}]},
		{id: 'plan', find: {re: /(?<=HOLD  )3/, area: 'P'}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
