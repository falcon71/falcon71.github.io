import {defineScreen, place, showPage} from '../../../../generator/api.ts';
import {ACTIVE, CRSR, DIS, MODE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'SET 10 page with the voltage alert on',
	boot: {position: place('KSEA'), simVars: [{name: 'ELECTRICAL MAIN BUS VOLTAGE', unit: 'volts', value: 28.5}]},
	steps: async u => {
		await showPage(u, 'SET', 10);
		u.panel.crsr();
		// The inner knob switches the alert on
		u.panel.inner(1);
		await u.ticks();
	},
	fields: [
		{id: 'title', find: {area: 'P', row: 0}},
		{id: 'voltage', find: {re: /Bus Volt +[\d.-]+V/, area: 'P'}},
		{id: 'alert', find: {re: /Alert Volt +\S+/, area: 'P'}},
		{id: 'delay', find: {re: /Alert Delay +\d+S/, area: 'P'}},
		DIS,
		ACTIVE,
		MODE,
		CRSR,
	],
});
