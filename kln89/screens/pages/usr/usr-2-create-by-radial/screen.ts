import {defineScreen, showPage, wait} from '../../../../generator/api.ts';
import {HOME} from '../../../shared/user-waypoints.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'USR 2 of a user waypoint made from a reference waypoint',
	boot: {position: HOME},
	steps: async u => {
		await showPage(u, 'USR', 0);
		u.panel.keyboard();
		u.panel.type('HOME');
		await u.ticks(4);
		u.panel.keyboard();
		// The fifth cell of the identifier, User Pos L/L?, then User Pos R/D?
		u.panel.outer(2);
		await u.ticks();
		u.panel.ent();
		await u.ticks(4);
		// Ref, approved with a second ENT
		u.panel.keyboard();
		u.panel.type('SEA');
		await u.ticks(4);
		u.panel.keyboard();
		u.panel.ent();
		await u.ticks(4);
		u.panel.ent();
		await u.ticks(4);
		u.panel.keyboard();
		u.panel.type('2000');
		u.panel.keyboard();
		u.panel.ent();
		await u.ticks(4);
		u.panel.keyboard();
		u.panel.type('0100');
		u.panel.keyboard();
		u.panel.ent();
		await wait(6000);
	},
	fields: [
		{id: 'ident', find: {re: /HOME/, area: 'P'}},
		{id: 'ref', find: {re: /Ref: +SEA/, area: 'P'}},
		{id: 'rad', find: {re: /Rad: +[\d.]+°/, area: 'P'}},
		{id: 'dist', find: {re: /Dis: +[\d.]+nm/, area: 'P'}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
