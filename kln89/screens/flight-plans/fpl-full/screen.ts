import {
	ADJUST_COURSE_DELAY, answerMessages, courseDeg, defineScreen, facility, flyAircraft, place, savedFlightplan, showPage, wait,
} from '../../../generator/api.ts';
import {FULL_PLAN} from '../../shared/flight-plans.ts';
import {ACTIVE, DIS} from '../../shared/status-column.ts';

const KBLI = place('KBLI');
const KORS = place('KORS');
// On the first leg, which waypoint 1 is part of
const POSITION = {lat: (KBLI.lat + KORS.lat) / 2, lon: (KBLI.lon + KORS.lon) / 2};

defineScreen(import.meta.url, {
	title: 'A full FPL 0 whose first waypoint is part of the active leg',
	boot: {position: POSITION, storage: savedFlightplan(0, FULL_PLAN.map(facility))},
	steps: async u => {
		flyAircraft({...POSITION, altitudeFt: 3500, groundspeedKt: 100, trackTrue: courseDeg(POSITION, KORS)});
		await wait(ADJUST_COURSE_DELAY + 2000);
		await answerMessages(u);
		await showPage(u, 'FPL', 0);
		u.panel.crsr();
		u.panel.outer(1);
		await u.ticks();
		u.panel.inner(1);
		await u.ticks();
	},
	fields: [
		{id: 'column', find: {re: />Dis/, area: 'P'}},
		{id: 'wpts', find: [{re: /1:KBLI/, area: 'P'}, {re: /2:KORS/, area: 'P'}, {re: /3:KFHR/, area: 'P'}]},
		{id: 'last', find: {re: /20:KEUG/, area: 'P'}},
		{id: 'values', find: [{re: /\d+$/, area: 'P', row: 1}, {re: /\d+$/, area: 'P', row: 2}, {re: /\d+$/, area: 'P', row: 3}]},
		DIS,
		ACTIVE,
		{id: 'message', find: [{re: /Fpl Is/, area: 'S'}, {re: /Full/, area: 'S'}]},
	],
});
