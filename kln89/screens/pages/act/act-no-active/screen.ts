import {defineScreen, place, showPage, wait} from '../../../../generator/api.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'ACT page without an active waypoint',
	boot: {position: place('KSEA')},
	steps: async u => {
		// No flight plan and no direct-to
		await showPage(u, 'ACT', null);
		await wait(2000);
	},
	fields: [
		{id: 'text', find: [{re: /No Active/, area: 'P'}, {re: /Waypoint/, area: 'P'}]},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
