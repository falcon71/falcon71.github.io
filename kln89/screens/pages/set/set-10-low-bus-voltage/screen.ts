import {defineScreen, place, setting, wait} from '../../../../generator/api.ts';

defineScreen(import.meta.url, {
	title: 'The message page with Low Bus Voltage',
	keepMessages: true,
	boot: {position: place('KSEA'), storage: {[setting('busAlertEnabled')]: true}, simVars: [{name: 'ELECTRICAL MAIN BUS VOLTAGE', unit: 'volts', value: 9}]},
	steps: async u => {
		// Longer than the delay of the alert, which is 15 seconds
		await wait(20_000);
		u.panel.msg();
		await u.ticks();
	},
	fields: [
		{id: 'message', find: [{re: /\*Low Bus Voltage/, area: 'F'}, {re: /Check Charging System/, area: 'F'}]},
	],
});
