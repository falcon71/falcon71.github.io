import {defineScreen, place, showPage} from '../../../../generator/api.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'SET 4 page with turn anticipation enabled',
	boot: {position: place('KSEA')},
	steps: async u => {
		await showPage(u, 'SET', 4);
	},
	fields: [
		{id: 'title', find: [{area: 'P', row: 0}, {area: 'P', row: 1}]},
		{id: 'value', find: {area: 'P', row: 2}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
