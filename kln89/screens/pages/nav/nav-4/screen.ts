import {defineScreen} from '../../../../generator/api.ts';
import {fly} from '../../../shared/kpdx-ksea.ts';
import {AIRCRAFT, BOTTOM, nav4Boot, RANGE, showNav4, waypointsField} from '../../../shared/nav4.ts';
import {ACTIVE, DIS, MODE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'NAV 4 on the leg from KPDX to KSEA',
	boot: nav4Boot({nav4Range: 100}),
	steps: async u => {
		await fly(u);
		await showNav4(u);
	},
	fields: [
		DIS,
		ACTIVE,
		MODE,
		BOTTOM,
		RANGE,
		{id: 'leg', find: {map: true, draw: /^plain KPDX KSEA$/}},
		waypointsField('KPDX|KSEA'),
		AIRCRAFT,
	],
});
