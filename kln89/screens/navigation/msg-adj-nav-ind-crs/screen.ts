import {ADJUST_COURSE_DELAY, courseDeg, defineScreen, flyAircraft, place, wait} from '../../../generator/api.ts';
import {BOOT} from '../../shared/kpdx-ksea.ts';

const {position} = BOOT;

// The unit reads the course of the external indicator, the default of the harness, which stands at 0
defineScreen(import.meta.url, {
	title: 'The message page with Adj Nav Crs to 351°',
	keepMessages: true,
	boot: BOOT,
	steps: async u => {
		flyAircraft({...position!, altitudeFt: 5500, groundspeedKt: 123, trackTrue: courseDeg(position!, place('KSEA'))});
		await wait(ADJUST_COURSE_DELAY + 2000);
		u.panel.msg();
		await u.ticks();
	},
	fields: [
		{id: 'message', find: {re: /\*Adj Nav Crs to \d+\u00B0/, area: 'F'}},
	],
});
