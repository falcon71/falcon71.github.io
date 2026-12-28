import {defineScreen} from '../../../generator/api.ts';
import {BOOT, fly} from '../../shared/kpdx-ksea.ts';
import {CRSR, DIS, GS, MODE} from '../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'NAV 1 with the cursor on the CDI scale factor',
	boot: BOOT,
	steps: async u => {
		await fly(u);
		u.panel.crsr();
		// From the D-bar over the direction to fly to the CDI scale factor
		u.panel.clr();
		u.panel.clr();
		await u.ticks();
	},
	fields: [
		{id: 'from', find: {re: /KPDX/, area: 'P', row: 0}},
		{id: 'arrow', find: {re: /\u25B6/, area: 'P', row: 0}},
		{id: 'to', find: {re: /KSEA/, area: 'P', row: 0}},
		{id: 'scale', find: {re: />CDI Scale: ?[\d.]+nm/, area: 'P'}},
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
