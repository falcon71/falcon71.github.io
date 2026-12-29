import {defineScreen, showPage} from '../../../../generator/api.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';
import {ACQUIRING_BOOT, powerOnAcquiring} from '../acquiring.ts';

defineScreen(import.meta.url, {
	title: 'OTH 1, acquiring satellites',
	boot: ACQUIRING_BOOT,
	steps: async u => {
		await powerOnAcquiring(u);
		await showPage(u, 'OTH', 1);
		await u.ticks(4);
	},
	fields: [
		{id: 'state', find: {re: /State +\S+/, area: 'P'}},
		{id: 'altitude', find: {re: /GPS Alt +\S+/, area: 'P'}},
		{id: 'error', find: [{re: /Estimated Posn/, area: 'P'}, {re: /Error +\S+/, area: 'P'}]},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
