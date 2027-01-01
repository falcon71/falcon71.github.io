import {defineScreen, place, showPage} from '../../../../generator/api.ts';
import {batteryXml} from '../../../../../vendor/kln89/kln89/test/harness/emergencyBattery';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'The second SET 10 page of an aircraft with an emergency battery',
	boot: {
		position: place('KSEA'),
		panelXml: batteryXml(),
		// The circuit of the unit has power, so the unit does not run on the emergency battery
		simVars: [
			{name: 'L:TEST_CIRCUIT', unit: 'bool', value: 1},
			{name: 'L:TEST_BATTERY', unit: 'bool', value: 1},
			{name: 'ELECTRICAL MAIN BUS VOLTAGE', unit: 'volts', value: 28.5},
		],
	},
	steps: async u => {
		await showPage(u, 'SET', 10);
		u.panel.inner(1);
		await u.ticks();
	},
	fields: [
		{id: 'title', find: {area: 'P', row: 0}},
		{id: 'use-at', find: {re: /Use At +[\d.]+ V/, area: 'P'}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
