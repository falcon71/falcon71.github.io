import {defineScreen, showPage, wait} from '../../../../generator/api.ts';
import {BOOT, fly} from '../../../shared/kpdx-ksea.ts';
import {ACTIVE, CRSR, DIS, MODE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'NAV 2 with KPDX entered as the reference waypoint',
	boot: BOOT,
	steps: async u => {
		await fly(u);
		await showPage(u, 'NAV', 2);
		u.panel.crsr();
		u.panel.outer(1);
		u.panel.keyboard();
		u.panel.type('KPDX');
		await u.ticks(4);
		u.panel.keyboard();
		// The first ENT shows the waypoint page of KPDX, the second approves it
		u.panel.ent();
		await u.ticks(8);
		u.panel.ent();
		await wait(2000);
	},
	fields: [
		{id: 'title', find: {re: />PRESENT POSN/, area: 'P'}},
		{id: 'ref', find: {re: /Ref: +\w+/, area: 'P'}},
		{id: 'radial', find: {re: /\d+\u00B0Fr/, area: 'P'}},
		{id: 'dist', find: {re: /[\d.]+nm/, area: 'P'}},
		DIS,
		ACTIVE,
		MODE,
		CRSR,
	],
});
