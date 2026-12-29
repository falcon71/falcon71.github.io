import {defineScreen, wait} from '../../../generator/api.ts';
import {boot, fly, planDescent, short} from '../vnav-state.ts';

// The descent of the screen vnav/alt-2-countdown, then NAV 1, and the aircraft about 80 seconds before the descent point
defineScreen(import.meta.url, {
	title: 'The message page with Vnv Alert',
	keepMessages: true,
	boot: boot(40),
	steps: async u => {
		const aircraft = await fly(u, 40);
		await planDescent(u);
		u.panel.alt();
		await u.ticks();
		Object.assign(aircraft, short(21));
		await wait(3000);
		u.panel.msg();
		await u.ticks();
	},
	fields: [
		{id: 'message', find: {area: 'F', row: 0}},
	],
});
