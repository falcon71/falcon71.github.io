import {defineScreen, showPage} from '../../../../generator/api.ts';
import {HOME} from '../../../shared/user-waypoints.ts';
import {ACTIVE, CRSR, DIS, MODE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'USR 1 while a latitude and a longitude are entered',
	boot: {position: HOME},
	steps: async u => {
		await showPage(u, 'USR', 0);
		u.panel.keyboard();
		u.panel.type('HOME');
		await u.ticks(4);
		u.panel.keyboard();
		// The fifth cell of the identifier, then User Pos L/L?
		u.panel.outer(1);
		await u.ticks();
		u.panel.ent();
		await u.ticks(4);
		// The latitude: N 47 20.00
		u.panel.keyboard();
		u.panel.type('N472000');
		await u.ticks();
		u.panel.keyboard();
		u.panel.ent();
		await u.ticks(4);
	},
	fields: [
		{id: 'ident', find: {re: /HOME/, area: 'P'}},
		{id: 'lat', find: {re: /N *\d+°[\d.]+'/, area: 'P'}},
		{id: 'lon', find: {re: /_+°__\.__'/, area: 'P'}},
		{id: 'bearing', find: {re: />.*nm/, area: 'P'}},
		DIS,
		ACTIVE,
		MODE,
		CRSR,
	],
});
