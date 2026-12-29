import {defineScreen, showPage} from '../../../../generator/api.ts';
import {BOOT, fly} from '../../../shared/kpdx-ksea.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'OTH 3, calculating',
	boot: BOOT,
	steps: async u => {
		await fly(u);
		await showPage(u, 'OTH', 3);
		await u.ticks();
	},
	fields: [
		{id: 'dest', find: {re: /RAIM @Dest:\S*/, area: 'P'}},
		{id: 'eta', find: {re: /ETA: +[\d:-]+/, area: 'P'}},
		{id: 'zone', find: {re: /UTC/, area: 'P'}},
		{id: 'result', find: [{area: 'P', row: 2}, {area: 'P', row: 3}]},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
