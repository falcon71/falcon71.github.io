import {
	ADJUST_COURSE_DELAY, answerMessages, courseDeg, defineScreen, facility, flyAircraft, place, pointFrom, savedFlightplan,
	showPage, wait,
} from '../../../../generator/api.ts';
import {DIS, GS, MODE, PAGE} from '../../../shared/status-column.ts';

const KPDX = place('KPDX');
const OLM = place('OLM');
const POSITION = pointFrom(OLM, courseDeg(OLM, KPDX), 30);

defineScreen(import.meta.url, {
	title: 'ACT page of a VOR',
	// The stored flight plan KPDX, OLM, KSEA, flown 30 NM short of OLM, so that the VOR is the active waypoint
	boot: {
		position: POSITION,
		storage: savedFlightplan(0, [facility('KPDX'), facility('OLM'), facility('KSEA')]),
	},
	steps: async u => {
		flyAircraft({...POSITION, altitudeFt: 5500, groundspeedKt: 123, trackTrue: courseDeg(POSITION, OLM)});
		await wait(ADJUST_COURSE_DELAY + 2000);
		await answerMessages(u);
		await showPage(u, 'ACT', 1);
	},
	fields: [
		{id: 'arrow', find: {re: /▶/, area: 'P', row: 0}},
		{id: 'number', find: {re: /2(?= OLM)/, area: 'P', row: 0}},
		{id: 'ident', find: {re: /OLM/, area: 'P', row: 0}},
		{id: 'freq', find: {re: /\d+\.\d\d/, area: 'P', row: 0}},
		{id: 'name', find: {area: 'P', row: 1}},
		{id: 'lat', find: {re: /[NS] *\d+°[\d.]+'/, area: 'P'}},
		{id: 'lon', find: {re: /[EW] *\d+°[\d.]+'/, area: 'P'}},
		DIS,
		GS,
		MODE,
		PAGE,
	],
});
