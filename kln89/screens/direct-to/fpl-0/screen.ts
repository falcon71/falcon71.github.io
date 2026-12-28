import {
	ADJUST_COURSE_DELAY, answerMessages, courseDeg, defineScreen, facility, flyAircraft, place, pointFrom, savedFlightplan,
	showPage, wait,
} from '../../../generator/api.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../shared/status-column.ts';

const KPDX = place('KPDX');
const KOLM = place('KOLM');
// 20 NM out of KPDX on the first leg of the flight plan from KPDX over KOLM to KSEA
const POSITION = pointFrom(KPDX, courseDeg(KPDX, KOLM), 20);

defineScreen(import.meta.url, {
	title: 'FPL 0 after a direct-to to a waypoint of the flight plan',
	boot: {position: POSITION, storage: savedFlightplan(0, [facility('KPDX'), facility('KOLM'), facility('KSEA')])},
	steps: async u => {
		flyAircraft({...POSITION, altitudeFt: 5500, groundspeedKt: 120, trackTrue: courseDeg(POSITION, KOLM)});
		await wait(ADJUST_COURSE_DELAY + 2000);
		await answerMessages(u);
		await showPage(u, 'FPL', 0);
		u.panel.crsr();
		// The cursor starts on the title of the column at the top right; one step of the outer knob moves it to KOLM
		u.panel.outer(1);
		await u.ticks();
		u.panel.directTo();
		await u.ticks(4);
		u.panel.ent();
		await wait(ADJUST_COURSE_DELAY + 2000);
		await answerMessages(u);
		// NAV 1 shows after the direct-to; back to FPL 0
		await showPage(u, 'FPL', 0);
	},
	fields: [
		{id: 'column', find: {re: />Dis/, area: 'P'}},
		{id: 'plan', find: [{re: /1:KPDX/, area: 'P'}, {re: /\u25B6 ?2:KOLM/, area: 'P'}, {re: /3:KSEA/, area: 'P'}, {re: /4:_____/, area: 'P'}]},
		{id: 'values', find: [{re: /\d+$/, area: 'P', row: 1}, {re: /\d+$/, area: 'P', row: 2}]},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
