import {defineScreen} from '../../../../generator/api.ts';
import {BOOT} from '../../../shared/kpdx-ksea.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';
import {showIntervals} from '../intervals.ts';

defineScreen(import.meta.url, {
	title: 'OTH 3, a result with several intervals',
	boot: BOOT,
	steps: async u => {
		await showIntervals(u);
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
