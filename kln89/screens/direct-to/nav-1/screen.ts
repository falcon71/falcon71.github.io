import {answerMessages, ADJUST_COURSE_DELAY, courseDeg, defineScreen, flyAircraft, place, wait} from '../../../generator/api.ts';
import {typeIdent} from '../../../../vendor/kln89/kln89/test/harness/identEntry';
import {DIS, GS, MODE, PAGE} from '../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'NAV 1 right after a direct-to',
	boot: {position: place('KPDX')},
	steps: async u => {
		flyAircraft({...place('KPDX'), altitudeFt: 3500, groundspeedKt: 120, trackTrue: courseDeg(place('KPDX'), place('KBFI'))});
		await u.ticks(8);
		u.panel.directTo();
		await u.ticks();
		await typeIdent(u, 'KBFI', 2, 11);
		u.panel.ent();
		await u.ticks(4);
		u.panel.ent();
		// The direct-to raises Adj Nav Crs to, which a pilot answers on the indicator
		await wait(ADJUST_COURSE_DELAY + 2000);
		await answerMessages(u);
	},
	fields: [
		{id: 'from', find: {re: /\S(?=\u25B6)/, area: 'P', row: 0}},
		{id: 'arrow', find: {re: /\u25B6/, area: 'P', row: 0}},
		{id: 'to', find: {re: /KBFI/, area: 'P', row: 0}},
		{id: 'cdi', find: {area: 'P', row: 1}},
		{id: 'dtk', find: {re: /DTK \d+\u00B0/, area: 'P'}},
		{id: 'tk', find: {re: /(?<= )TK \d+\u00B0/, area: 'P'}},
		{id: 'brg', find: {re: />\d+\u00B0To/, area: 'P'}},
		{id: 'ete', find: {re: /\d*:\d\d/, area: 'P', row: 3}},
		DIS,
		GS,
		MODE,
		PAGE,
	],
});
