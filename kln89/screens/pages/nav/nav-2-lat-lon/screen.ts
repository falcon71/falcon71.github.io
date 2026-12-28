import {defineScreen, showPage} from '../../../../generator/api.ts';
import {BOOT, fly} from '../../../shared/kpdx-ksea.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'NAV 2 with latitude and longitude',
	boot: BOOT,
	steps: async u => {
		await fly(u);
		await showPage(u, 'NAV', 2);
		// CLR on the title changes to latitude and longitude
		u.panel.crsr();
		u.panel.clr();
		u.panel.crsr();
		await u.ticks(4);
	},
	fields: [
		{id: 'title', find: {re: />PRESENT POSN/, area: 'P'}},
		{id: 'lat', find: {re: /[NS] *\d+\u00B0[\d.]+'/, area: 'P'}},
		{id: 'lon', find: {re: /[EW] *\d+\u00B0[\d.]+'/, area: 'P'}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
