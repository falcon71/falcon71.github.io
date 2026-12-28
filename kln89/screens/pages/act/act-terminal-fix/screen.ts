import {ADJUST_COURSE_DELAY, answerMessages, defineScreen, place, pointFrom, showPage, wait} from '../../../../generator/api.ts';
import {typeIdent} from '../../../../../vendor/kln89/kln89/test/harness/identEntry';
import {DIS, GS, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'ACT page of an intersection',
	// 25 NM west of KBKE, with a direct-to to CAKPU, a named waypoint of KBKE's procedures, which shows as an intersection
	boot: {position: pointFrom(place('KBKE'), 270, 25)},
	steps: async u => {
		u.panel.directTo();
		await u.ticks();
		await typeIdent(u, 'CAKPU', 2, 11);
		u.panel.ent();
		await u.ticks(4);
		// The second ENT approves the waypoint page
		u.panel.ent();
		// The Direct To raises Adj Nav Crs to, which a pilot answers on the indicator
		await wait(ADJUST_COURSE_DELAY + 2000);
		await answerMessages(u);
		await showPage(u, 'ACT', 1);
	},
	fields: [
		{id: 'arrow', find: {re: /▶/, area: 'P', row: 0}},
		{id: 'number', find: {area: 'P', row: 0, from: 1, to: 4}},
		{id: 'ident', find: {re: /CAKPU/, area: 'P', row: 0}},
		{id: 'type', find: {re: /I(?= *$)/, area: 'P', row: 0}},
		{id: 'lat', find: {re: /[NS] *\d+°[\d.]+'/, area: 'P'}},
		{id: 'lon', find: {re: /[EW] *\d+°[\d.]+'/, area: 'P'}},
		{id: 'bearing', find: {re: />.*nm/, area: 'P'}},
		DIS,
		GS,
		MODE,
		PAGE,
	],
});
