import {
	ADJUST_COURSE_DELAY, answerMessages, courseDeg, defineScreen, facility, flyAircraft, place, savedFlightplan, wait,
} from '../../../../generator/api.ts';
import {AIRCRAFT, BOTTOM, nav4Boot, RANGE, showNav4, waypointsField} from '../../../shared/nav4.ts';
import {ACTIVE, DIS, MODE} from '../../../shared/status-column.ts';

const KPDX = place('KPDX');
const KOLM = place('KOLM');
const POSITION = {lat: (KPDX.lat + KOLM.lat) / 2, lon: (KPDX.lon + KOLM.lon) / 2};

defineScreen(import.meta.url, {
	title: 'NAV 4, actual track up, on the first leg of a flight plan',
	boot: nav4Boot({nav4Range: 100, nav4Orientation: 'TK'}, {
		position: POSITION,
		storage: savedFlightplan(0, [facility('KPDX'), facility('KOLM'), facility('KSEA')]),
	}),
	steps: async u => {
		flyAircraft({...POSITION, altitudeFt: 5500, groundspeedKt: 123, trackTrue: courseDeg(POSITION, KOLM)});
		await wait(ADJUST_COURSE_DELAY + 2000);
		await answerMessages(u);
		await showNav4(u);
	},
	fields: [
		DIS,
		ACTIVE,
		MODE,
		BOTTOM,
		RANGE,
		{id: 'legs', find: {map: true, draw: /^plain /, many: true}},
		waypointsField('KPDX|KOLM|KSEA'),
		AIRCRAFT,
	],
});
