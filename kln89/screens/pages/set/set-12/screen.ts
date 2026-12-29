import {defineScreen, place, showPage} from '../../../../generator/api.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'SET 12 page',
	boot: {position: place('KSEA')},
	steps: async u => {
		await showPage(u, 'SET', 12);
	},
	fields: [
		{id: 'title', find: {area: 'P', row: 0}},
		{id: 'gps', find: {re: /GPS Acq: \S+/, area: 'P'}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
