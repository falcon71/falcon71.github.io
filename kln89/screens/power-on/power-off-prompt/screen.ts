import {defineScreen, place, wait} from '../../../generator/api.ts';
import {batteryXml, untilPrompt} from '../../../../vendor/kln89/kln89/test/harness/emergencyBattery';
import {coreSimEnv} from '../../../../vendor/kln89/klncore/testing/sim/install';

defineScreen(import.meta.url, {
	title: 'The power-off prompt of a unit on the emergency battery of the aircraft',
	boot: {
		position: place('KSEA'),
		panelXml: batteryXml(),
		simVars: [
			{name: 'L:TEST_CIRCUIT', unit: 'bool', value: 1},
			{name: 'L:TEST_BATTERY', unit: 'bool', value: 1},
			{name: 'ELECTRICAL MAIN BUS VOLTAGE', unit: 'volts', value: 28},
		],
	},
	steps: async u => {
		await wait(2000);
		// The aircraft loses its electrical power, and the emergency battery takes over
		coreSimEnv().sim.set('L:TEST_CIRCUIT', 'bool', false);
		await untilPrompt(u, 26);
	},
	fields: [
		{
			id: 'prompt',
			find: [
				{re: /Turning Power Off/, area: 'F'},
				{re: /in \d\d Seconds/, area: 'F'},
				{re: /Press Any Button to/, area: 'F'},
				{re: /Remain On/, area: 'F'},
			],
		},
	],
});
