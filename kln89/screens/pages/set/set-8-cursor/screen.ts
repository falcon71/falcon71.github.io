import {defineScreen, place, showPage} from '../../../../generator/api.ts';
import {ACTIVE, CRSR, DIS, MODE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'SET 8 page with millibars chosen',
	boot: {position: place('KSEA')},
	steps: async u => {
		await showPage(u, 'SET', 8);
		u.panel.crsr();
		// One step of the inner knob changes the baro unit at once
		u.panel.inner(1);
		await u.ticks();
	},
	fields: [
		{id: 'title', find: {area: 'P', row: 0}},
		{id: 'baro', find: {re: /Baro +: \S+/, area: 'P'}},
		{id: 'altitude', find: {re: /Alt-APT ?: \S+/, area: 'P'}},
		{id: 'distance', find: {re: /Dist-Vel: \S+/, area: 'P'}},
		DIS,
		ACTIVE,
		MODE,
		CRSR,
	],
});
