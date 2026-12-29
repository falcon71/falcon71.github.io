import {defineScreen, place, showPage} from '../../../../generator/api.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'SET 9 page without altitude alerting',
	boot: {position: place('KSEA')},
	steps: async u => {
		await showPage(u, 'SET', 9);
	},
	fields: [
		{id: 'title', find: [{area: 'P', row: 0}, {area: 'P', row: 1}]},
		{id: 'disabled', find: {re: /Feature Disabled/, area: 'P'}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
