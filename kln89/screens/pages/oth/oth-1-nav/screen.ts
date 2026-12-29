import {defineScreen, showPage} from '../../../../generator/api.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';
import {BOOT, fly} from '../../../shared/kpdx-ksea.ts';

defineScreen(import.meta.url, {
	title: 'OTH 1, navigating',
	boot: BOOT,
	steps: async u => {
		await fly(u);
		await showPage(u, 'OTH', 1);
		await u.ticks(4);
	},
	fields: [
		{id: 'state', find: {re: /State +\S+( \S)?/, area: 'P'}},
		{id: 'altitude', find: {re: /GPS Alt +\S+/, area: 'P'}},
		{id: 'error', find: [{re: /Estimated Posn/, area: 'P'}, {re: /Error +\S+/, area: 'P'}]},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
