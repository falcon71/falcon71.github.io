import {
	ADJUST_COURSE_DELAY, answerMessages, courseDeg, defineScreen, flyAircraft, place, pointFrom, wait,
} from '../../../../generator/api.ts';
import {BOOT} from '../../../shared/kpdx-ksea.ts';
import {AIRCRAFT, BOTTOM, MENU_PROMPT, nav4Boot, RANGE, showNav4, waypointsField} from '../../../shared/nav4.ts';
import {ACTIVE, DIS, MODE} from '../../../shared/status-column.ts';

const KPDX = place('KPDX');
const KSEA = place('KSEA');
const ON_LEG = {lat: (KPDX.lat + KSEA.lat) / 2, lon: (KPDX.lon + KSEA.lon) / 2};
// 2 NM to the right of the leg
const POSITION = pointFrom(ON_LEG, courseDeg(KPDX, KSEA) + 90, 2);

defineScreen(import.meta.url, {
	title: 'NAV 4 with the cross-track error in the bottom line of the status column',
	boot: nav4Boot({nav4Range: 100}, {...BOOT, position: POSITION}),
	steps: async u => {
		flyAircraft({...POSITION, altitudeFt: 5500, groundspeedKt: 123, trackTrue: courseDeg(POSITION, KSEA)});
		await wait(ADJUST_COURSE_DELAY + 2000);
		await answerMessages(u);
		await showNav4(u);
		// The outer knob goes from the range scale past Menu? to the bottom line; CLR steps to the ETE, then to XTK
		u.panel.crsr();
		await u.ticks(4);
		u.panel.outer(-2);
		u.panel.clr();
		u.panel.clr();
		await u.ticks(8);
	},
	fields: [
		DIS,
		ACTIVE,
		MODE,
		BOTTOM,
		MENU_PROMPT,
		RANGE,
		{id: 'leg', find: {map: true, draw: /^plain KPDX KSEA$/}},
		waypointsField('KPDX|KSEA'),
		AIRCRAFT,
	],
});
