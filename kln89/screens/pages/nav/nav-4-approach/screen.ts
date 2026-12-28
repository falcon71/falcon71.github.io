import {
	answerMessages, courseDeg, defineScreen, facility, flyAircraft, place, pointFrom, savedFlightplan, showPage, wait,
} from '../../../../generator/api.ts';
import {rnav34lWaypoints} from '../../../shared/apt-7-8.ts';
import {AIRCRAFT, BOTTOM, nav4Boot, RANGE, waypointsField} from '../../../shared/nav4.ts';
import {ACTIVE, DIS, MODE} from '../../../shared/status-column.ts';

const KSEA = place('KSEA');
const POSITION = pointFrom(KSEA, 110, 7);

defineScreen(import.meta.url, {
	title: 'NAV 4 along the RNAV approach to 34L at KSEA, near the runway',
	boot: nav4Boot({nav4Range: 10}, {position: POSITION, storage: savedFlightplan(0, [facility('KPDX'), facility('KSEA')])}),
	steps: async u => {
		flyAircraft({...POSITION, altitudeFt: 5500, groundspeedKt: 120, trackTrue: courseDeg(POSITION, KSEA)});
		await wait(20000);
		await answerMessages(u);
		// The approach by way of SONDR, loaded on APT 8
		await rnav34lWaypoints(u);
		u.panel.ent();
		await u.ticks(8);
		await wait(3000);
		await answerMessages(u);
		await showPage(u, 'NAV', 4);
		await u.ticks(8);
		await answerMessages(u);
		// Arming the approach asks for the baro setting, a message that stays until the ALT page has shown. The button goes
		// to ALT 1, to ALT 2 and back to NAV 4
		for (let i = 0; i < 3; i++) {
			u.panel.alt();
			await u.ticks(8);
		}
		await answerMessages(u);
	},
	fields: [
		DIS,
		ACTIVE,
		MODE,
		BOTTOM,
		RANGE,
		{id: 'legs', find: {map: true, draw: /^plain /, many: true}},
		waypointsField('JALON|HOVOS|RW34L|KSEA'),
		AIRCRAFT,
	],
});
