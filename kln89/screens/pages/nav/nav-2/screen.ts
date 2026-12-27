import {defineScreen, showPage} from '../../../../generator/api.ts';
import {BOOT, fly} from '../../../shared/kpdx-ksea.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'NAV 2 page',
	boot: BOOT,
	steps: async u => {
		await fly(u);
		await showPage(u, 'NAV', 2);
		await u.ticks(4);
	},
	fields: [
		{id: 'title', find: {re: />PRESENT POSN/, area: 'P'}},
		{id: 'ref', find: {re: /Ref: +\w+/, area: 'P'}},
		{id: 'radial', find: {re: /\d+\u00B0Fr/, area: 'P'}},
		{id: 'dist', find: {re: /[\d.]+nm/, area: 'P'}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
