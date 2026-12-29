import {ADJUST_COURSE_DELAY, courseDeg, defineScreen, flyAircraft, place, wait} from '../../../generator/api.ts';
import {BOOT} from '../../shared/kpdx-ksea.ts';
import {DIS, GS, MODE, PAGE, PROMPT} from '../../shared/status-column.ts';

const {position} = BOOT;

// The active leg raises Adj Nav Crs to nnn°, which nobody has read: the message prompt flashes
defineScreen(import.meta.url, {
	title: 'The message prompt, flashing',
	keepMessages: true,
	boot: BOOT,
	steps: async () => {
		flyAircraft({...position!, altitudeFt: 5500, groundspeedKt: 123, trackTrue: courseDeg(position!, place('KSEA'))});
		await wait(ADJUST_COURSE_DELAY + 2000);
	},
	fields: [
		{id: 'area', find: [0, 1, 2, 3].map(row => ({area: 'P' as const, row}))},
		DIS,
		GS,
		PROMPT,
		MODE,
		PAGE,
	],
});
