import {defineScreen, place, showPage} from '../../../../generator/api.ts';
import {storeRemarks} from '../../../shared/waypoint-remarks.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';
defineScreen(import.meta.url, {
	title: 'OTH 5, the waypoints with remarks',
	boot: {position: place('KSEA')},
	steps: async u => {
		await storeRemarks(u);
		await showPage(u, 'OTH', 5);
		await u.ticks(4);
	},
	fields: [
		{id: 'title', find: {re: /Wpts w\/Remarks/, area: 'P'}},
		{id: 'waypoints', find: [{re: /HOME +U/, area: 'P'}, {re: /KBFI +A/, area: 'P'}, {re: /KTIW +A/, area: 'P'}]},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
