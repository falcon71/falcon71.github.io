import {
	ADJUST_COURSE_DELAY, answerMessages, courseDeg, defineScreen, facility, flyAircraft, place, savedFlightplan, wait,
} from '../../../generator/api.ts';
import {bangr9AddQuestion} from '../../shared/apt-7-8.ts';
import {FULL_PLAN} from '../../shared/flight-plans.ts';
import {ACTIVE, CRSR, DIS, MODE, PROMPT} from '../../shared/status-column.ts';

// Twenty airports without KSEA, the aircraft on the last leg, so that the first waypoint is free to go. KSEA must be added
// with its SID, and the unit asks first whether to add it and then whether to make room for it.
const PLAN = FULL_PLAN.map(ident => ident === 'KSEA' ? 'KAWO' : ident);
const KSLE = place('KSLE');
const KEUG = place('KEUG');
const POSITION = {lat: (KSLE.lat + KEUG.lat) / 2, lon: (KSLE.lon + KEUG.lon) / 2};

defineScreen(import.meta.url, {
	title: 'The question to make room in FPL 0 for a procedure',
	boot: {position: POSITION, storage: savedFlightplan(0, PLAN.map(facility))},
	steps: async u => {
		flyAircraft({...POSITION, altitudeFt: 5500, groundspeedKt: 120, trackTrue: courseDeg(POSITION, KEUG)});
		await wait(ADJUST_COURSE_DELAY + 2000);
		await answerMessages(u);
		await bangr9AddQuestion(u);
		u.panel.ent();
		await u.ticks(8);
	},
	fields: [
		{id: 'text', find: [{re: /Delete 1 Wpt/, area: 'P'}, {re: /to Make Room/, area: 'P'}, {re: /in Flight Plan/, area: 'P'}]},
		{id: 'continue', find: {re: /CONTINUE\?/, area: 'P'}},
		DIS,
		ACTIVE,
		PROMPT,
		MODE,
		CRSR,
	],
});
