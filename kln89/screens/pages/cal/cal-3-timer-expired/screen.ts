import {defineScreen, place, setting, showPage, wait} from '../../../../generator/api.ts';

defineScreen(import.meta.url, {
	title: 'The message page with Timer Expired',
	keepMessages: true,
	boot: {position: place('KPDX'), start: new Date('2026-06-01T20:00:00Z'), storage: {[setting('timezone')]: 12}},
	steps: async u => {
		await showPage(u, 'CAL', 3);
		u.panel.crsr();
		// The cursor comes on at the zone; three steps further on are the hours of `in:`, one more the minutes
		u.panel.outer(4);
		u.panel.inner(1);
		u.panel.inner(1);
		u.panel.crsr();
		await wait(130000);
		u.panel.msg();
		await u.ticks();
	},
	fields: [
		{id: 'message', find: {re: /\*Timer Expired/, area: 'F'}},
	],
});
