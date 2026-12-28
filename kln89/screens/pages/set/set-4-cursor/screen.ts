import {defineScreen, place, showPage} from '../../../../generator/api.ts';
import {ACTIVE, CRSR, DIS, MODE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'SET 4 page with the cursor on, turn anticipation disabled',
	boot: {position: place('KSEA')},
	steps: async u => {
		await showPage(u, 'SET', 4);
		u.panel.crsr();
		// One step of the inner knob changes the setting at once
		u.panel.inner(1);
		await u.ticks();
	},
	fields: [
		{id: 'title', find: [{area: 'P', row: 0}, {area: 'P', row: 1}]},
		{id: 'value', find: {area: 'P', row: 2}},
		DIS,
		ACTIVE,
		MODE,
		CRSR,
	],
});
