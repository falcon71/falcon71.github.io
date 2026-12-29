import {defineScreen, flyAircraft, setting, wait} from '../../../generator/api.ts';
import {SOUTH} from '../states.ts';

// 8 NM south of the area, flying north at 90 kt: the track of the next 10 minutes, 15 NM, meets the area
defineScreen(import.meta.url, {
	title: 'The message page with Airspace Alert',
	keepMessages: true,
	boot: {position: SOUTH, storage: {[setting('airspaceAlertEnabled')]: true}},
	steps: async u => {
		flyAircraft({...SOUTH, altitudeFt: 6000, groundspeedKt: 90, trackTrue: 0});
		await wait(40000);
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
