import {defineScreen, setting} from '../../../generator/api.ts';
import {directToKtiw, flyAlong, KFHR} from '../../shared/tut1.ts';

defineScreen(import.meta.url, {
	title: 'MSG page with the airspace alert for the Seattle Class B',
	keepMessages: true,
	boot: {position: KFHR, storage: {[setting('airspaceAlertEnabled')]: true}},
	steps: async u => {
		const aircraft = await directToKtiw(u);
		// The unit checks the areas near the aircraft every few seconds
		await flyAlong(aircraft, 40, 40);
		u.panel.msg();
		await u.ticks();
	},
	fields: [
		{id: 'message', find: {re: /\*Airspace Alert/, area: 'F'}},
		{id: 'name', find: {re: /SEATTLE CLASS B/, area: 'F'}},
		{id: 'type', find: {re: /CL B/, area: 'F'}},
		{id: 'limits', find: {re: /Below \d+ft/, area: 'F'}},
	],
});
