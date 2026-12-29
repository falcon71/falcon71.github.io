import {defineScreen, place, showPage} from '../../../../generator/api.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'SET 10 page with the voltage alert off',
	boot: {position: place('KSEA'), simVars: [{name: 'ELECTRICAL MAIN BUS VOLTAGE', unit: 'volts', value: 28.5}]},
	steps: async u => {
		await showPage(u, 'SET', 10);
	},
	fields: [
		{id: 'title', find: {area: 'P', row: 0}},
		{id: 'voltage', find: {re: /Bus Volt +[\d.-]+V/, area: 'P'}},
		{id: 'alert', find: {re: /Alert Volt +\S+/, area: 'P'}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
