import {
	ADJUST_COURSE_DELAY, answerMessages, courseDeg, defineScreen, facility, flyAircraft, place, pointFrom, savedFlightplan, wait,
} from '../../../../generator/api.ts';
import {AIRCRAFT, BOTTOM, nav4Boot, RANGE, showNav4, waypointsField} from '../../../shared/nav4.ts';
import {ACTIVE, DIS, MODE} from '../../../shared/status-column.ts';

const KSEA = place('KSEA');
const POSITION = pointFrom(KSEA, 190, 20);

defineScreen(import.meta.url, {
	title: 'NAV 4 with the SUA selection on',
	boot: nav4Boot({nav4Range: 30}, {position: POSITION, storage: savedFlightplan(0, [facility('KPDX'), facility('KSEA')])}),
	steps: async u => {
		flyAircraft({...POSITION, altitudeFt: 5500, groundspeedKt: 123, trackTrue: courseDeg(POSITION, KSEA)});
		await wait(ADJUST_COURSE_DELAY + 2000);
		await answerMessages(u);
		await showNav4(u);
		// SUA: on in the menu
		u.panel.crsr();
		await u.ticks(4);
		u.panel.outer(-1);
		await u.ticks(4);
		u.panel.ent();
		await u.ticks(8);
		u.panel.inner(1);
		await u.ticks(4);
		u.panel.crsr();
		await u.ticks(8);
	},
	fields: [
		DIS,
		ACTIVE,
		MODE,
		BOTTOM,
		RANGE,
		{id: 'sua', find: {map: true, draw: /^sua /, many: true}},
		{id: 'leg', find: {map: true, draw: /^plain /, many: true}},
		waypointsField('KPDX|KSEA'),
		AIRCRAFT,
	],
});
