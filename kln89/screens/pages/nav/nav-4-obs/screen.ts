import {defineScreen} from '../../../../generator/api.ts';
import {COURSE_ON_UNIT} from '../../../shared/course-on-unit.ts';
import {BOOT, fly} from '../../../shared/kpdx-ksea.ts';
import {AIRCRAFT, BOTTOM, nav4Boot, RANGE, showNav4, waypointsField} from '../../../shared/nav4.ts';
import {ACTIVE, DIS, MODE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'NAV 4 in OBS mode',
	boot: nav4Boot({nav4Range: 100}, {...BOOT, panelXml: COURSE_ON_UNIT}),
	steps: async u => {
		await fly(u);
		await showNav4(u);
		// The button puts the cursor on the course: 45 degrees to the right of the leg's
		u.panel.obs();
		await u.ticks(4);
		u.panel.inner(45);
		await u.ticks(4);
		u.panel.crsr();
		await u.ticks(12);
	},
	fields: [
		DIS,
		ACTIVE,
		MODE,
		BOTTOM,
		RANGE,
		{id: 'course-line', find: {map: true, draw: /^plain /, many: true}},
		waypointsField('KPDX|KSEA'),
		AIRCRAFT,
	],
});
