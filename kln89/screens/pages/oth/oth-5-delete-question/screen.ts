import {defineScreen, place, showPage} from '../../../../generator/api.ts';
import {storeRemarks} from '../../../shared/waypoint-remarks.ts';
import {ACTIVE, CRSR, DIS, MODE, PROMPT} from '../../../shared/status-column.ts';
defineScreen(import.meta.url, {
	title: 'OTH 5 with the question to delete a remark',
	boot: {position: place('KSEA')},
	steps: async u => {
		await storeRemarks(u);
		await showPage(u, 'OTH', 5);
		u.panel.crsr();
		u.panel.outer(1);
		u.panel.clr();
		await u.ticks(4);
	},
	fields: [
		{id: 'title', find: {re: /Wpts w\/Remarks/, area: 'P'}},
		{id: 'question', find: {re: /Del +KBFI +A\?/, area: 'P'}},
		{id: 'others', find: [{re: /HOME +U/, area: 'P'}, {re: /KTIW +A/, area: 'P'}]},
		DIS,
		ACTIVE,
		PROMPT,
		MODE,
		CRSR,
	],
});
