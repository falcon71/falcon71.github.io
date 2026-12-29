import {
	ADJUST_COURSE_DELAY, answerMessages, courseDeg, defineScreen, facility, flyAircraft, place, pointFrom, savedFlightplan,
	wait,
} from '../../../../generator/api.ts';
import {ACTIVE, CRSR, DIS, MODE} from '../../../shared/status-column.ts';

// Flying from KSEA to KYKM, 10 NM out, with the Cascades ahead
const KSEA = place('KSEA');
const KYKM = place('KYKM');
const POSITION = pointFrom(KSEA, courseDeg(KSEA, KYKM), 10);

defineScreen(import.meta.url, {
	title: 'ALT 1 page',
	boot: {position: POSITION, storage: savedFlightplan(0, [facility('KSEA'), facility('KYKM')])},
	steps: async u => {
		flyAircraft({...POSITION, altitudeFt: 7500, groundspeedKt: 120, trackTrue: courseDeg(POSITION, KYKM)});
		await wait(ADJUST_COURSE_DELAY + 2000);
		await answerMessages(u);
		u.panel.alt();
		await wait(2000);
	},
	fields: [
		{id: 'baro', find: {re: /BARO:\S+/, area: 'P'}},
		{id: 'msa', find: {re: /MSA +\d+ft/, area: 'P'}},
		{id: 'esa', find: {re: /ESA +\d+ft/, area: 'P'}},
		DIS,
		ACTIVE,
		MODE,
		CRSR,
	],
});
