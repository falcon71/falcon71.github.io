import {defineScreen, place, showPage} from '../../../../generator/api.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'SET 3 page',
	boot: {position: place('KSEA')},
	steps: async u => {
		await showPage(u, 'SET', 3);
	},
	fields: [
		{id: 'ground', find: [{area: 'P', row: 0}, {area: 'P', row: 1}]},
		{id: 'key', find: {re: /Key +\S+/, area: 'P'}},
		{id: 'update', find: {re: /Update pub DB\?/, area: 'P'}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
