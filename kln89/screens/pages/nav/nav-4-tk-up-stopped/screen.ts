import {
	ADJUST_COURSE_DELAY, answerMessages, courseDeg, defineScreen, flyAircraft, place, wait,
} from '../../../../generator/api.ts';
import {BOOT} from '../../../shared/kpdx-ksea.ts';
import {BOTTOM, nav4Boot, RANGE, showNav4} from '../../../shared/nav4.ts';
import {ACTIVE, DIS, MODE} from '../../../shared/status-column.ts';

const KPDX = place('KPDX');
const KSEA = place('KSEA');
const POSITION = {lat: (KPDX.lat + KSEA.lat) / 2, lon: (KPDX.lon + KSEA.lon) / 2};

defineScreen(import.meta.url, {
	title: 'NAV 4, actual track up, with the aircraft standing still',
	boot: nav4Boot({nav4Range: 100, nav4Orientation: 'TK'}, BOOT),
	steps: async u => {
		const aircraft = flyAircraft({...POSITION, altitudeFt: 0, groundspeedKt: 123, trackTrue: courseDeg(POSITION, KSEA)});
		await wait(ADJUST_COURSE_DELAY + 2000);
		await answerMessages(u);
		// NAV 4 is selected while the aircraft moves, and stays when it stops
		await showNav4(u);
		aircraft.groundspeedKt = 0;
		await wait(5000);
	},
	fields: [DIS, ACTIVE, MODE, BOTTOM, RANGE],
});
