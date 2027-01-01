import {defineScreen} from '../../../generator/api.ts';
import {AIRCRAFT, BOTTOM, RANGE, waypointsField} from '../../shared/nav4.ts';
import {ACTIVE, DIS, MODE} from '../../shared/status-column.ts';
import {pastThreshold, tut2MapBoot} from '../../shared/tut2.ts';

defineScreen(import.meta.url, {
	title: 'NAV 4 past the missed approach point, 1 NM beyond the threshold',
	boot: tut2MapBoot,
	steps: pastThreshold,
	fields: [
		waypointsField('RW32L|KBFI|DUANE'),
		AIRCRAFT,
		DIS,
		ACTIVE,
		MODE,
		BOTTOM,
		RANGE,
	],
});
