import {defineScreen, place, wait} from '../../../generator/api.ts';

defineScreen(import.meta.url, {
	title: 'The Power-On page',
	boot: {position: place('KSEA')},
	steps: async u => {
		// The unit has been started with its engine running, which skips the start-up pages, so the knob switches it off
		// and on again
		u.panel.power();
		u.panel.power();
		// Past the dark screen and the logo
		await wait(22000);
	},
	fields: [
		{id: 'title', find: {re: /KLN 89B +GPS +ORS \d+/, area: 'F'}},
		{id: 'test', find: {re: /Self-Test in Progress/, area: 'F'}},
		{id: 'copyright', find: [{re: /©1998 AlliedSignal/, area: 'F'}, {re: /Avionics, Inc\./, area: 'F'}]},
	],
});
