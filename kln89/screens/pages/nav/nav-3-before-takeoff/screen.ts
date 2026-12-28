import {ADJUST_COURSE_DELAY, answerMessages, defineScreen, facility, place, savedFlightplan, showPage, wait} from '../../../../generator/api.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'NAV 3 on the ground before takeoff',
	boot: {position: place('KPDX'), storage: savedFlightplan(0, [facility('KPDX'), facility('KSEA')])},
	steps: async u => {
		await wait(ADJUST_COURSE_DELAY + 2000);
		await answerMessages(u);
		await showPage(u, 'NAV', 3);
		await u.ticks(4);
	},
	fields: [
		{id: 'time', find: [{re: /Time/, area: 'P'}, {re: /\d{4}/, area: 'P', row: 0}]},
		{id: 'zone', find: {re: /UTC/, area: 'P'}},
		{id: 'depart', find: {re: /Depart +----/, area: 'P'}},
		{id: 'eta', find: {re: /ETA +\w+ +----/, area: 'P'}},
		{id: 'flight', find: {re: /Flight +--:--/, area: 'P'}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
