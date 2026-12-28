import {defineScreen, place, pointFrom, wait} from '../../../generator/api.ts';

// A position about 75.8° N, north of the area in which the unit knows the magnetic variation; no waypoint is shown
defineScreen(import.meta.url, {
	title: 'The message page with Magnetic Var Invalid',
	keepMessages: true,
	boot: {position: pointFrom(place('KSEA'), 0, 1700)},
	steps: async u => {
		await wait(2000);
		u.panel.msg();
		await u.ticks();
	},
	fields: [
		{id: 'message', find: [{re: /\*Magnetic Var Invalid/, area: 'F'}, {re: /Nav Data Referenced/, area: 'F'}, {re: /To True North/, area: 'F'}]},
	],
});
