import {defineScreen} from '../../../generator/api.ts';
import {AIRCRAFT, BOTTOM, RANGE, waypointsField} from '../../shared/nav4.ts';
import {ACTIVE, DIS, MODE} from '../../shared/status-column.ts';
import {approachActive, showApproachMap, tut2MapBoot} from '../../shared/tut2.ts';

defineScreen(import.meta.url, {
	title: 'NAV 4 on the approach, 1.6 NM before the FAF',
	boot: tut2MapBoot,
	steps: async u => {
		await approachActive(u);
		await showApproachMap(u);
	},
	fields: [
		{id: 'legs', find: {map: true, draw: /^plain /, many: true}},
		waypointsField('AUBRN|DUANE|RW32L|KBFI|COVOG'),
		AIRCRAFT,
		DIS,
		ACTIVE,
		MODE,
		BOTTOM,
		RANGE,
	],
});
