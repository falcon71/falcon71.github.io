import {defineScreen, place, showPage} from '../../../../generator/api.ts';
import {ACTIVE, CRSR, DIS, MODE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'SET 5 page with K chosen',
	boot: {position: place('KSEA')},
	steps: async u => {
		await showPage(u, 'SET', 5);
		u.panel.crsr();
		// From A to K, which takes effect at once
		u.panel.inner(10);
		await u.ticks();
	},
	fields: [
		{id: 'title', find: [{area: 'P', row: 0}, {area: 'P', row: 1}, {area: 'P', row: 2}]},
		{id: 'character', find: {re: /Entry: \S/, area: 'P'}},
		DIS,
		ACTIVE,
		MODE,
		CRSR,
	],
});
