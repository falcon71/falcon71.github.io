import {
	ADJUST_COURSE_DELAY, answerMessages, courseDeg, defineScreen, facility, flyAircraft, place, savedFlightplan, showPage, wait,
} from '../../../generator/api.ts';
import {FULL_PLAN} from '../../shared/flight-plans.ts';
import {ACTIVE, CRSR, DIS, MODE, PROMPT} from '../../shared/status-column.ts';

const KSEA = place('KSEA');
const KPWT = place('KPWT');
// On the leg from KSEA to KPWT, far behind waypoint 1, so that waypoint 1 is free to go
const POSITION = {lat: (KSEA.lat + KPWT.lat) / 2, lon: (KSEA.lon + KPWT.lon) / 2};

defineScreen(import.meta.url, {
	title: 'The question to delete a waypoint to make room in FPL 0',
	boot: {position: POSITION, storage: savedFlightplan(0, FULL_PLAN.map(facility))},
	steps: async u => {
		flyAircraft({...POSITION, altitudeFt: 3500, groundspeedKt: 100, trackTrue: courseDeg(POSITION, KPWT)});
		await wait(ADJUST_COURSE_DELAY + 2000);
		await answerMessages(u);
		await showPage(u, 'FPL', 0);
		u.panel.crsr();
		// From the title of the column one step to the waypoint below it
		u.panel.outer(1);
		await u.ticks();
		u.panel.inner(1);
		await u.ticks();
	},
	fields: [
		{id: 'text', find: [{re: /Delete 1 Wpt/, area: 'P'}, {re: /to Make Room/, area: 'P'}, {re: /in Flight Plan/, area: 'P'}]},
		{id: 'continue', find: {re: /Continue\?/, area: 'P'}},
		DIS,
		ACTIVE,
		PROMPT,
		MODE,
		CRSR,
	],
});
