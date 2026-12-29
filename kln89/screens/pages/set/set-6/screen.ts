import {defineScreen, place, showPage} from '../../../../generator/api.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'SET 6 page',
	boot: {position: place('KSEA')},
	steps: async u => {
		await showPage(u, 'SET', 6);
	},
	fields: [
		{id: 'title', find: [{area: 'P', row: 0}, {area: 'P', row: 1}]},
		{id: 'length', find: {re: /Length: +\d+ft/, area: 'P'}},
		{id: 'surface', find: {re: /Surface: +ANY/, area: 'P'}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
