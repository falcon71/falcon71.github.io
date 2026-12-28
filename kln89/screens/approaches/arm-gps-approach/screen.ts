import {defineScreen, wait} from '../../../generator/api.ts';
import {armedOnFinal, BOOT, moveTo, onFinal} from '../states.ts';

// The approach armed, then disarmed with the GPS APR switch; FPL 0 leads on to the FAF OPOYU, 2.7 NM ahead
defineScreen(import.meta.url, {
	title: 'The message page with Arm GPS Approach',
	keepMessages: true,
	boot: BOOT,
	steps: async u => {
		const aircraft = await armedOnFinal(u);
		u.panel.apprArm();
		await wait(2000);
		moveTo(aircraft, onFinal(2.7), 100, aircraft.trackTrue);
		await wait(4000);
		u.panel.msg();
		await u.ticks();
	},
	fields: [
		{id: 'message', find: [{area: 'F', row: 0}]},
	],
});
