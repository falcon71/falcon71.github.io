import {defineScreen, place, showPage} from '../../../../generator/api.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'SET 3 page with the loader not ready',
	boot: {position: place('KSEA')},
	steps: async u => {
		await showPage(u, 'SET', 3);
		u.panel.crsr();
		u.panel.ent();
		u.panel.ent();
		await u.ticks();
	},
	fields: [
		{id: 'loader', find: [{area: 'P', row: 1}, {area: 'P', row: 2}]},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
