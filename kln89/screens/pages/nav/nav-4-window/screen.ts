import {defineScreen} from '../../../../generator/api.ts';
import {fly} from '../../../shared/kpdx-ksea.ts';
import {AIRCRAFT, BOTTOM, nav4Boot, RANGE, showNav4, waypointsField} from '../../../shared/nav4.ts';
import {ACTIVE, DIS, MODE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'NAV 4 with the scanning window on KPDX',
	boot: nav4Boot({nav4Range: 100}),
	steps: async u => {
		await fly(u);
		await showNav4(u);
		// The pulled knob opens the window on the active waypoint; one step counterclockwise goes back to KPDX
		u.panel.pullScan();
		await u.ticks(4);
		u.panel.inner(-1);
		await u.ticks(8);
	},
	fields: [
		DIS,
		ACTIVE,
		MODE,
		BOTTOM,
		RANGE,
		{id: 'window', find: {re: /KPDX/, area: 'M', row: 3}},
		{id: 'leg', find: {map: true, draw: /^plain KPDX KSEA$/}},
		waypointsField('KPDX|KSEA'),
		AIRCRAFT,
	],
});
