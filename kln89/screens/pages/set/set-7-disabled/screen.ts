import {defineScreen, place, showPage} from '../../../../generator/api.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'SET 7 page with the airspace alert disabled',
	boot: {position: place('KSEA')},
	steps: async u => {
		await showPage(u, 'SET', 7);
	},
	fields: [
		{id: 'title', find: {area: 'P', row: 0}},
		{id: 'enable', find: {re: /DISABLED/, area: 'P'}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
