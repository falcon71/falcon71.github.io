import {
	ADJUST_COURSE_DELAY, answerMessages, courseDeg, defineScreen, facility, flyAircraft, place, pointFrom, savedFlightplan,
	showPage, wait,
} from '../../../generator/api.ts';
import {ACTIVE, CRSR, DIS, MODE, PROMPT} from '../../shared/status-column.ts';

const KPDX = place('KPDX');
const KOLM = place('KOLM');
// 20 NM out of KPDX on the first leg of the flight plan from KPDX over KOLM to KSEA
const POSITION = pointFrom(KPDX, courseDeg(KPDX, KOLM), 20);

defineScreen(import.meta.url, {
	title: 'The Direct To page in OBS mode, set to ACTIVATE',
	boot: {position: POSITION, storage: savedFlightplan(0, [facility('KPDX'), facility('KOLM'), facility('KSEA')])},
	steps: async u => {
		flyAircraft({...POSITION, altitudeFt: 5500, groundspeedKt: 120, trackTrue: courseDeg(POSITION, KOLM)});
		await wait(ADJUST_COURSE_DELAY + 2000);
		await answerMessages(u);
		u.panel.obs();
		await u.ticks(8);
		// The cursor on a waypoint of FPL 0 that is not the active one: the Direct To page offers it
		await showPage(u, 'FPL', 0);
		u.panel.crsr();
		u.panel.outer(2);
		await u.ticks();
		u.panel.directTo();
		await u.ticks();
		// In OBS mode the button switches the title between DIRECT TO: and ACTIVATE:
		u.panel.directTo();
		await u.ticks(4);
	},
	fields: [
		{id: 'title', find: {re: /ACTIVATE:/, area: 'P'}},
		{id: 'ident', find: {re: /KSEA/, area: 'P'}},
		DIS,
		ACTIVE,
		PROMPT,
		MODE,
		CRSR,
	],
});
