import {defineScreen, facility, place, savedFlightplan, wait} from '../../../../generator/api.ts';

// KPDX and KSEA lie in the same Center, so the plan crosses no boundary and the computation finds nothing to insert
defineScreen(import.meta.url, {
	title: 'CTR 1 after a computation that found no new center waypoints',
	show: 'right',
	boot: {position: place('KPDX'), storage: savedFlightplan(1, ['KPDX', 'KSEA'].map(facility))},
	steps: async u => {
		await u.panel.selectPage('L', 'FPL 1');
		await u.panel.selectPage('R', 'CTR 1');
		await u.panel.ent();
		// The unit computes the waypoints for a few seconds
		await wait(3000);
	},
	fields: [
		{id: 'none', find: [{re: /NO NEW CTR/, area: 'R'}, {re: /WPTS FOUND/, area: 'R'}]},
		{id: 'page', find: {re: /CTR 1/, area: 'S'}},
	],
});
