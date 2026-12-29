import {defineScreen} from '../../../generator/api.ts';
import {AIRCRAFT, BOTTOM, RANGE, waypointsField} from '../../shared/nav4.ts';
import {ACTIVE, DIS, MODE} from '../../shared/status-column.ts';
import {pastChins, showMap, tut2MapBoot} from '../../shared/tut2.ts';

defineScreen(import.meta.url, {
	title: 'NAV 4 in actual track up on the leg from CHINS to RADDY',
	boot: tut2MapBoot,
	steps: async u => {
		await pastChins(u, 8);
		await showMap(u);
	},
	fields: [
		{id: 'legs', find: {map: true, draw: /^plain /, many: true}},
		waypointsField('RADDY|HUMPP|CHINS'),
		AIRCRAFT,
		DIS,
		ACTIVE,
		MODE,
		BOTTOM,
		RANGE,
	],
});
