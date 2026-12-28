import {defineScreen} from '../../../../generator/api.ts';
import {AIRCRAFT, BOTTOM, RANGE, waypointsField} from '../../../shared/nav4.ts';
import {BOOT, flyToKykm} from '../../../shared/nav4-places.ts';
import {ACTIVE, DIS, MODE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'NAV 4 with the VOR and APT selections on',
	boot: BOOT,
	steps: flyToKykm,
	fields: [
		DIS,
		ACTIVE,
		MODE,
		BOTTOM,
		RANGE,
		{id: 'leg', find: {map: true, draw: /^plain KELN KYKM$/}},
		waypointsField('KELN|KYKM'),
		{id: 'vors', find: {map: true, draw: /^icon \u25A1 /, many: true}},
		{id: 'airports', find: {map: true, draw: /^icon \+ /, many: true}},
		{id: 'names', find: {map: true, draw: /^label (?!KELN |KYKM )/, many: true}},
		AIRCRAFT,
	],
});
