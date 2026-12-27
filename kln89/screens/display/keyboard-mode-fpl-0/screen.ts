import {defineScreen, place, showPage} from '../../../generator/api.ts';
import {ACTIVE, DIS, MODE} from '../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'FPL 0 in keyboard mode after two waypoints are entered',
	boot: {position: place('KPDX')},
	steps: async u => {
		await showPage(u, 'FPL', 0);
		u.panel.crsr();
		// The left click on *CRSR*, at the bottom of the status column
		u.panel.clickCell(3, 2);
		// Each identifier: type it, press Enter for the waypoint page, press Enter again to approve it
		for (const ident of ['KPDX', 'KSEA']) {
			u.panel.type(ident);
			await u.ticks(4);
			u.panel.key('Enter');
			await u.ticks(4);
			u.panel.key('Enter');
			await u.ticks(4);
		}
	},
	fields: [
		DIS,
		ACTIVE,
		MODE,
		{id: 'kybd', find: {re: /\*KYBD\*/, area: 'S'}},
		{id: 'column', find: {re: />Dis/, area: 'P'}},
		{id: 'waypoints', find: [{re: /1:KPDX/, area: 'P'}, {re: /2:KSEA/, area: 'P'}, {area: 'P', row: 0, from: 0, to: 1}, {area: 'P', row: 1, from: 0, to: 1}]},
		{id: 'values', find: {re: /112/, area: 'P'}},
		{id: 'next', find: {re: /3:_____/, area: 'P'}},
	],
});
