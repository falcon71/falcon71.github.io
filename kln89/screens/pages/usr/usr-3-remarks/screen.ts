import {defineScreen, showPage, wait} from '../../../../generator/api.ts';
import {HOME, storeHome} from '../../../shared/user-waypoints.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'USR 3 with a remark',
	boot: {position: HOME},
	steps: async u => {
		await storeHome(u);
		await showPage(u, 'USR', 3);
		await wait(2000);
		u.panel.crsr();
		// The five cells of the identifier, then the first line
		u.panel.outer(5);
		await u.ticks();
		u.panel.keyboard();
		u.panel.type('GRASS STRIP');
		await u.ticks();
		u.panel.keyboard();
		u.panel.ent();
		await u.ticks(4);
		u.panel.crsr();
		await u.ticks(4);
	},
	fields: [
		{id: 'ident', find: {re: /HOME/, area: 'P'}},
		{id: 'remark', find: [{area: 'P', row: 1}]},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
