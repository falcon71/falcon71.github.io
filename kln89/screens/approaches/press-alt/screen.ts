import {defineScreen} from '../../../generator/api.ts';
import {arming, BOOT} from '../states.ts';

// The approach loaded, then the aircraft within the 30 NM at which it arms; the message stays until an ALT page is shown
defineScreen(import.meta.url, {
	title: 'The message page with Press ALT To Set Baro',
	keepMessages: true,
	boot: BOOT,
	steps: async u => {
		await arming(u);
		u.panel.msg();
		await u.ticks();
	},
	fields: [
		{id: 'message', find: [{area: 'F', row: 0}]},
	],
});
