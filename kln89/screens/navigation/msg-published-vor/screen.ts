import {defineScreen, facility, place, savedFlightplan, wait} from '../../../generator/api.ts';
import {COURSE_ON_UNIT} from '../../shared/course-on-unit.ts';
import {typeMagvar} from '../../shared/magvar-entry.ts';

// The VOR SEA is the active waypoint, on the leg from KPDX
defineScreen(import.meta.url, {
	title: 'The message page with Mag Var for Published VOR Being Used',
	keepMessages: true,
	boot: {position: place('KPDX'), panelXml: COURSE_ON_UNIT, storage: savedFlightplan(0, [facility('KPDX'), facility('SEA')])},
	steps: async u => {
		await typeMagvar(u);
		u.panel.ent();
		await u.ticks(4);
		u.panel.crsr();
		u.panel.obs();
		await wait(2000);
		u.panel.msg();
		await u.ticks();
	},
	fields: [
		{id: 'message', find: [{re: /\*Mag Var for Published/, area: 'F'}, {re: /VOR Being Used/, area: 'F'}]},
	],
});
