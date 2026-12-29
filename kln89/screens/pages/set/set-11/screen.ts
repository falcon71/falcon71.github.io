import {defineScreen, place, showPage} from '../../../../generator/api.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'SET 11 page',
	boot: {position: place('KSEA')},
	steps: async u => {
		await showPage(u, 'SET', 11);
	},
	fields: [
		{id: 'title', find: [{area: 'P', row: 0}, {area: 'P', row: 1}]},
		{id: 'step', find: {re: /\d Default/, area: 'P'}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
