import {defineScreen} from '../../../../generator/api.ts';
import {BOOT, fly} from '../../../shared/kpdx-ksea.ts';
import {CRSR, DIS, GS, MODE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'NAV 1 with the cursor on the line that CLR changes',
	boot: BOOT,
	steps: async u => {
		await fly(u);
		u.panel.crsr();
		// The first press of CLR shows the direction and the distance to the leg in place of the D-bar
		u.panel.clr();
		await u.ticks();
	},
	fields: [
		{id: 'from', find: {re: /KPDX/, area: 'P', row: 0}},
		{id: 'arrow', find: {re: /\u25B6/, area: 'P', row: 0}},
		{id: 'to', find: {re: /KSEA/, area: 'P', row: 0}},
		{id: 'fly', find: {re: /> Fly [LR] +[\d.]+nm/, area: 'P'}},
		{id: 'dtk', find: {re: /DTK \d+\u00B0/, area: 'P'}},
		{id: 'tk', find: {re: /(?<= )TK \d+\u00B0/, area: 'P'}},
		{id: 'brg', find: {re: />\d+\u00B0To/, area: 'P'}},
		{id: 'ete', find: {re: /\d+:\d\d/, area: 'P', row: 3}},
		DIS,
		GS,
		MODE,
		CRSR,
	],
});
