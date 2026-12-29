import {defineScreen, flyAircraft, setting, wait} from '../../../generator/api.ts';
import {INSIDE} from '../states.ts';

// The aircraft inside an area at 6,000 ft with the airspace alert on
defineScreen(import.meta.url, {
	title: 'The message page with Inside SUA',
	keepMessages: true,
	boot: {position: INSIDE, storage: {[setting('airspaceAlertEnabled')]: true}},
	steps: async u => {
		flyAircraft({...INSIDE, altitudeFt: 6000, groundspeedKt: 90, trackTrue: 0});
		await wait(40000);
		u.panel.msg();
		await u.ticks();
	},
	fields: [
		{id: 'message', find: {re: /\*Inside SUA/, area: 'F'}},
		{id: 'name', find: {re: /SEATTLE CLASS B/, area: 'F'}},
		{id: 'type', find: {re: /CL B/, area: 'F'}},
		{id: 'limits', find: {re: /Below \d+ft/, area: 'F'}},
	],
});
