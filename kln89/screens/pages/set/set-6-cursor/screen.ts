import {defineScreen, place, showPage} from '../../../../generator/api.ts';
import {ACTIVE, CRSR, DIS, MODE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'SET 6 page with the cursor on the minimum runway length',
	boot: {position: place('KSEA')},
	steps: async u => {
		await showPage(u, 'SET', 6);
		u.panel.crsr();
		// One step of the inner knob changes the value at once
		u.panel.inner(1);
		await u.ticks();
	},
	fields: [
		{id: 'title', find: [{area: 'P', row: 0}, {area: 'P', row: 1}]},
		{id: 'length', find: {re: /Length: +\d+ft/, area: 'P'}},
		{id: 'surface', find: {re: /Surface: +ANY/, area: 'P'}},
		DIS,
		ACTIVE,
		MODE,
		CRSR,
	],
});
