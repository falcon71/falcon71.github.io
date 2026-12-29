import {ADJUST_COURSE_DELAY, answerMessages, defineScreen, showPage, wait} from '../../../generator/api.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../shared/status-column.ts';
import {loadChins5, PROCEDURES_BOOT} from '../states.ts';

// FPL 0 from KSEA to KBFI; CHINS5 with the transition YKM goes in front of KBFI
defineScreen(import.meta.url, {
	title: 'FPL 0 with a STAR',
	boot: PROCEDURES_BOOT,
	steps: async u => {
		await loadChins5(u);
		await wait(ADJUST_COURSE_DELAY + 5000);
		await answerMessages(u);
		await showPage(u, 'FPL', 0);
	},
	fields: [
		{id: 'header', find: {re: /\u2502 ?CHINS5-STAR/, area: 'P'}},
		{id: 'to', find: {re: /\u2514 ?2\.YKM/, area: 'P'}},
		{id: 'star', find: {re: /3\.CHINS/, area: 'P'}},
		{id: 'last', find: {re: /7:KBFI/, area: 'P'}},
		{id: 'values', find: [{re: /\S+$/, area: 'P', row: 1}, {re: /\S+$/, area: 'P', row: 2}, {re: /\S+$/, area: 'P', row: 3}]},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
