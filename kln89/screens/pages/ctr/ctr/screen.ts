import {defineScreen, place, wait} from '../../../../generator/api.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'CTR page with the Center at the present position',
	// Over Yakima, inside the Seattle Center
	boot: {position: place('KYKM')},
	steps: async u => {
		await wait(10000);
		u.panel.nrst();
		await u.ticks(4);
		u.panel.outer(7);
		await u.ticks(4);
		u.panel.ent();
		await u.ticks(8);
	},
	fields: [
		{id: 'center', find: {re: /SEATTLE CTR/, area: 'P', row: 0}},
		{id: 'frequency', find: {re: /\d{3}\.\d{2}/, area: 'P'}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
