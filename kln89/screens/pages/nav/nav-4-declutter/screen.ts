import {defineScreen} from '../../../../generator/api.ts';
import {AIRCRAFT, BOTTOM, RANGE, waypointsField} from '../../../shared/nav4.ts';
import {BOOT, flyToKykm} from '../../../shared/nav4-places.ts';
import {ACTIVE, DIS, MODE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'NAV 4 decluttered',
	boot: BOOT,
	steps: async u => {
		await flyToKykm(u);
		// CLR hides the selections; the menu entries stay as they are
		u.panel.clr();
		await u.ticks(8);
	},
	fields: [
		DIS,
		ACTIVE,
		MODE,
		BOTTOM,
		RANGE,
		{id: 'leg', find: {map: true, draw: /^plain KELN KYKM$/}},
		waypointsField('KELN|KYKM'),
		AIRCRAFT,
	],
});
