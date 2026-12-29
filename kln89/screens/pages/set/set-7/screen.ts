import {defineScreen, place, setting, showPage, wait} from '../../../../generator/api.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'SET 7 page with the airspace alert enabled',
	boot: {position: place('KYKM'), storage: {[setting('airspaceAlertEnabled')]: true}},
	steps: async u => {
		await wait(2000);
		await showPage(u, 'SET', 7);
	},
	fields: [
		{id: 'title', find: {area: 'P', row: 0}},
		{id: 'enable', find: {re: /ENABLED/, area: 'P'}},
		{id: 'buffer', find: {re: /Buffer:\u00B1\d{5}ft/, area: 'P'}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
