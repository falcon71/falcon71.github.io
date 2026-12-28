import {defineScreen} from '../../../../generator/api.ts';
import {BOOT, fly} from '../../../shared/kpdx-ksea.ts';
import {CRSR, DIS, GS, MODE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'NAV 1 with the radial on the last line',
	boot: BOOT,
	steps: async u => {
		await fly(u);
		u.panel.crsr();
		// The outer knob moves the cursor to the last line, where CLR changes the bearing to the radial
		u.panel.outer(1);
		u.panel.clr();
		await u.ticks();
	},
	fields: [
		{id: 'from', find: {re: /KPDX/, area: 'P', row: 0}},
		{id: 'arrow', find: {re: /\u25B6/, area: 'P', row: 0}},
		{id: 'to', find: {re: /KSEA/, area: 'P', row: 0}},
		{id: 'cdi', find: {re: />\s+[\uE030-\uE1FF]+/, area: 'P', row: 1}},
		{id: 'dtk', find: {re: /DTK \d+\u00B0/, area: 'P'}},
		{id: 'tk', find: {re: /(?<= )TK \d+\u00B0/, area: 'P'}},
		{id: 'radial', find: {re: />\d+\u00B0Fr/, area: 'P'}},
		{id: 'ete', find: {re: /\d+:\d\d/, area: 'P', row: 3}},
		DIS,
		GS,
		MODE,
		CRSR,
	],
});
