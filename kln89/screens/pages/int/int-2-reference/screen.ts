import {defineScreen, place, showPage, wait} from '../../../../generator/api.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'INT 2 with an entered reference waypoint',
	boot: {position: place('KSEA')},
	steps: async u => {
		await showPage(u, 'INT', 1);
		u.panel.keyboard();
		u.panel.type('LOFAL');
		await u.ticks(4);
		u.panel.keyboard();
		u.panel.crsr();
		await u.ticks();
		await showPage(u, 'INT', 2);
		await wait(9000);
		// Ref lies behind the five cells of the identifier
		u.panel.crsr();
		u.panel.outer(5);
		await u.ticks();
		u.panel.keyboard();
		u.panel.type('OLM');
		await u.ticks(4);
		u.panel.keyboard();
		// The first ENT shows the waypoint page of OLM, the second approves it
		u.panel.ent();
		await u.ticks(4);
		u.panel.ent();
		await u.ticks(4);
		u.panel.crsr();
		await wait(2000);
	},
	fields: [
		{id: 'ident', find: {re: /LOFAL/, area: 'P', row: 0}},
		{id: 'ref', find: {re: /Ref: +OLM/, area: 'P'}},
		{id: 'rad', find: {re: /Rad: +[\d.]+°/, area: 'P'}},
		{id: 'dist', find: {re: /Dis: +[\d.]+nm/, area: 'P'}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
