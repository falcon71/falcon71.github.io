import {defineScreen, ADJUST_COURSE_DELAY, answerMessages, showPage, wait} from '../../../../generator/api.ts';
import {GROUND_BOOT} from '../states.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'FPL 0 with the estimated time en route of a standing aircraft',
	boot: GROUND_BOOT,
	steps: async u => {
		await wait(ADJUST_COURSE_DELAY + 2000);
		await answerMessages(u);
		await showPage(u, 'FPL', 0);
		u.panel.crsr();
		await u.ticks();
		u.panel.clr();
		await u.ticks();
		u.panel.crsr();
		await u.ticks(4);
	},
	fields: [
		{id: 'from', find: {re: /\u250C ?1:KPDX/, area: 'P'}},
		{id: 'to', find: {re: /\u2514 ?2:KOLM/, area: 'P'}},
		{id: 'wpt', find: {re: /3:KSEA/, area: 'P'}},
		{id: 'blank', find: {re: /4:_____/, area: 'P'}},
		{id: 'column', find: {re: />ETE/, area: 'P'}},
		{id: 'values', find: [{re: /\S+$/, area: 'P', row: 1}, {re: /\S+$/, area: 'P', row: 2}]},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
