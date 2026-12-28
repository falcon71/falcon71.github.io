import {
	ADJUST_COURSE_DELAY, answerMessages, courseDeg, defineScreen, flyAircraft, place, pointFrom, showPage, wait,
} from '../../../generator/api.ts';
import {BOOT_FPL_1} from '../../shared/flight-plans.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../shared/status-column.ts';

const POSITION = pointFrom(place('KOLM'), courseDeg(place('KOLM'), place('KSEA')), 20);

defineScreen(import.meta.url, {
	title: 'FPL 0 after the question Use? on the second leg',
	boot: {...BOOT_FPL_1, position: POSITION},
	steps: async u => {
		flyAircraft({...POSITION, altitudeFt: 5500, groundspeedKt: 120, trackTrue: courseDeg(POSITION, place('KSEA'))});
		await showPage(u, 'FPL', 1);
		u.panel.crsr();
		u.panel.ent();
		// The unit makes the leg closest to the aircraft active, and a pilot answers the message of the leg
		await wait(ADJUST_COURSE_DELAY + 2000);
		await answerMessages(u);
		await showPage(u, 'FPL', 0);
	},
	fields: [
		{id: 'column', find: {re: />Dis/, area: 'P'}},
		{id: 'from-wpt', find: {re: /\u250C ?2:KOLM/, area: 'P'}},
		{id: 'to-wpt', find: {re: /\u2514 ?3:KSEA/, area: 'P'}},
		{id: 'blank', find: {re: /4:_____/, area: 'P'}},
		{id: 'values', find: {re: /\d+$/, area: 'P', row: 2}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
