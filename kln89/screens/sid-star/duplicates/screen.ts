import {defineScreen, facility, place, savedFlightplan, showPage} from '../../../generator/api.ts';
import {ACTIVE, CRSR, DIS, MODE} from '../../shared/status-column.ts';
import {loadBangr9} from '../states.ts';

// BANGR9 ends at ARRIE, which FPL 0 holds as an en route waypoint behind KSEA
defineScreen(import.meta.url, {
	title: 'FPL 0 with a waypoint twice after a SID',
	boot: {position: place('KSEA'), storage: savedFlightplan(0, ['KSEA', 'ARRIE', 'KBFI'].map(facility))},
	steps: async u => {
		await loadBangr9(u);
		await showPage(u, 'FPL', 0);
		u.panel.crsr();
		await u.ticks(4);
		// From the header in the top row, where the cursor comes on, over the six waypoints of the SID to the waypoint behind it
		u.panel.outer(7);
		await u.ticks(4);
	},
	fields: [
		{id: 'column', find: {re: />Dis/, area: 'P'}},
		{id: 'sid', find: {re: /6\.BANGR/, area: 'P'}},
		{id: 'copy', find: {re: /7\.ARRIE/, area: 'P'}},
		{id: 'enroute', find: {re: /8:ARRIE/, area: 'P'}},
		{id: 'last', find: {re: /9:KBFI/, area: 'P'}},
		{id: 'values', find: [{re: /\S+$/, area: 'P', row: 1}, {re: /\S+$/, area: 'P', row: 2}, {re: /\S+$/, area: 'P', row: 3}]},
		DIS,
		ACTIVE,
		MODE,
		CRSR,
	],
});
