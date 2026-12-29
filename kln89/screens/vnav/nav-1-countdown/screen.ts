import {defineScreen} from '../../../generator/api.ts';
import {DIS, GS, MODE, PAGE} from '../../shared/status-column.ts';
import {boot, fly, planDescent} from '../vnav-state.ts';

// The descent of the screen vnav/alt-2-countdown, watched on NAV 1 with Vnv chosen in the last line
defineScreen(import.meta.url, {
	title: 'NAV 1 counting down to the descent in its last line',
	boot: boot(40),
	steps: async u => {
		await fly(u, 40);
		await planDescent(u);
		// ALT leaves ALT 2 for NAV 1; the outer knob moves the cursor to the last line, where CLR steps to Fr and to Vnv
		u.panel.alt();
		await u.ticks();
		u.panel.crsr();
		u.panel.outer(1);
		u.panel.clr();
		u.panel.clr();
		u.panel.crsr();
		await u.ticks(4);
	},
	fields: [
		{id: 'from', find: {re: /KPDX/, area: 'P', row: 0}},
		{id: 'arrow', find: {re: /\u25B6/, area: 'P', row: 0}},
		{id: 'to', find: {re: /KSEA/, area: 'P', row: 0}},
		{id: 'cdi', find: {re: />\s+[\uE030-\uE1FF]+/, area: 'P', row: 1}},
		{id: 'dtk', find: {re: /DTK \d+\u00B0/, area: 'P'}},
		{id: 'tk', find: {re: /(?<= )TK \d+\u00B0/, area: 'P'}},
		{id: 'vnav', find: {re: />Vnv +\d+:\d\d/, area: 'P', row: 3}},
		{id: 'ete', find: {re: /\d+:\d\d(?= *$)/, area: 'P', row: 3}},
		DIS,
		GS,
		MODE,
		PAGE,
	],
});
