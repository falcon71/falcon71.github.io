import {
	ADJUST_COURSE_DELAY, answerMessages, courseDeg, defineScreen, facility, flyAircraft, place, savedFlightplan, wait,
} from '../../../../generator/api.ts';
import {AIRCRAFT, BOTTOM, MENU_PROMPT, nav4Boot, RANGE, showNav4, waypointsField} from '../../../shared/nav4.ts';
import {ACTIVE, DIS, MODE} from '../../../shared/status-column.ts';

const KYKM = place('KYKM');
const KPSC = place('KPSC');
const POSITION = {lat: KYKM.lat + (KPSC.lat - KYKM.lat) / 4, lon: KYKM.lon + (KPSC.lon - KYKM.lon) / 4};

defineScreen(import.meta.url, {
	title: 'NAV 4 with the cursor on the range scale, AUTO chosen',
	boot: nav4Boot({}, {position: POSITION, storage: savedFlightplan(0, [facility('KYKM'), facility('KPSC')])}),
	steps: async u => {
		flyAircraft({...POSITION, altitudeFt: 5500, groundspeedKt: 123, trackTrue: courseDeg(POSITION, KPSC)});
		await wait(ADJUST_COURSE_DELAY + 2000);
		await answerMessages(u);
		await showNav4(u);
		u.panel.crsr();
		await u.ticks(4);
	},
	fields: [
		DIS,
		ACTIVE,
		MODE,
		BOTTOM,
		MENU_PROMPT,
		RANGE,
		{id: 'leg', find: {map: true, draw: /^plain KYKM KPSC$/}},
		waypointsField('KYKM|KPSC'),
		AIRCRAFT,
	],
});
