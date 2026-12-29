import {defineScreen} from '../../../../generator/api.ts';
import {BOOT} from '../../../shared/kpdx-ksea.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';
import {showIntervals} from '../intervals.ts';

defineScreen(import.meta.url, {
	title: 'OTH 3, the second page of a result',
	boot: BOOT,
	steps: async u => {
		await showIntervals(u);
		u.panel.inner(1);
		await u.ticks(4);
	},
	fields: [
		{id: 'intervals', find: [{area: 'P', row: 0}, {area: 'P', row: 1}, {area: 'P', row: 2}, {area: 'P', row: 3}]},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
