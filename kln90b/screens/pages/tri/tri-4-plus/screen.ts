import {defineScreen, place, wait} from '../../../../generator/api.ts';
import {TRIP_ENTRIES, enterRoute} from '../states.ts';

defineScreen(import.meta.url, {
	title: 'TRI 4 page, second of two pages',
	show: 'left',
	boot: {position: place('KSEA'), storage: TRIP_ENTRIES},
	steps: async u => {
		await u.panel.selectPage('L', 'TRI 3');
		await enterRoute(u, 'KBLI', 'KPDX');
		await u.panel.selectPage('L', 'TRI 4');
		await wait(3000);
		await u.panel.inner('L', 1);
	},
	fields: [
		{id: 'area-1', find: [{area: 'L', row: 0}, {area: 'L', row: 1}]},
		{id: 'page', find: {re: /TRI.4/, area: 'S'}},
	],
});
