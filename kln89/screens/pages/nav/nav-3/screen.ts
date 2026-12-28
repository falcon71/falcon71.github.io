import {defineScreen, showPage, wait} from '../../../../generator/api.ts';
import {BOOT, fly} from '../../../shared/kpdx-ksea.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'NAV 3 in flight',
	boot: BOOT,
	steps: async u => {
		await fly(u);
		await wait(60000);
		await showPage(u, 'NAV', 3);
		await u.ticks(4);
	},
	fields: [
		{id: 'time', find: [{re: /Time/, area: 'P'}, {re: /\d{4}/, area: 'P', row: 0}]},
		{id: 'zone', find: {re: /UTC/, area: 'P'}},
		{id: 'depart', find: {re: /Depart +\d{4}/, area: 'P'}},
		{id: 'eta', find: {re: /ETA +\w+ +\d{4}/, area: 'P'}},
		{id: 'flight', find: {re: /Flight +\d+:\d\d/, area: 'P'}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
