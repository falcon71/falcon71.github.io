import {defineScreen, place, START_UP_MS, wait} from '../../../generator/api.ts';

defineScreen(import.meta.url, {
	title: 'The Database page of a current database',
	boot: {position: place('KSEA')},
	steps: async u => {
		u.panel.power();
		u.panel.power();
		await wait(START_UP_MS);
		// Approves the self test and leaves the Initialization page
		u.panel.ent();
		await u.ticks(4);
		u.panel.ent();
		await u.ticks(4);
	},
	fields: [
		{id: 'region', find: {re: /INTERNATIONAL Data Base/, area: 'F'}},
		{id: 'status', find: {re: /Expires \d\d [A-Z]{3} \d{4}/, area: 'F'}},
		{id: 'acknowledge', find: {re: /Acknowledge\?/, area: 'F'}},
	],
});
