import {answerMessages, defineScreen, place, pointFrom, showPage, wait} from '../../../generator/api.ts';
import {typeIdent} from '../../../../vendor/kln89/kln89/test/harness/identEntry';
import {showAirport} from '../../shared/apt-pages.ts';
import {ACTIVE, CRSR, DIS, MODE, PROMPT} from '../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'The page that asks how a waypoint of the approach is used',
	// 40 NM east of KYKM, beyond the 30 NM within which the approach arms, so that no message prompt shows
	boot: {position: pointFrom(place('KYKM'), 90, 40)},
	steps: async u => {
		await showAirport(u, 'KYKM');
		await showPage(u, 'APT', 8);
		u.panel.crsr();
		// The third approach of the list is VOR-A
		u.panel.outer(2);
		await u.ticks(4);
		u.panel.ent();
		await u.ticks(8);
		// ADD TO FPL 0?
		u.panel.ent();
		await wait(2000);
		await answerMessages(u);
		u.panel.directTo();
		await u.ticks();
		await typeIdent(u, 'YKM', 2, 11);
		u.panel.ent();
		await u.ticks(4);
	},
	fields: [
		{id: 'ident', find: {re: /YKM/, area: 'P', row: 0}},
		{id: 'question', find: {re: /Used as:/, area: 'P', row: 0}},
		{id: 'count', find: {re: /3(?= 1)/, area: 'P', row: 1}},
		{id: 'iaf', find: {re: /1 IAF +\?/, area: 'P'}},
		{id: 'faf', find: {re: /2 FAF +\?/, area: 'P'}},
		{id: 'mahp', find: {re: /3 MAHP +\?/, area: 'P'}},
		DIS,
		ACTIVE,
		PROMPT,
		MODE,
		CRSR,
	],
});
