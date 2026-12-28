import {defineScreen, showPage} from '../../../generator/api.ts';
import {AIRCRAFT, BOTTOM, RANGE, waypointsField} from '../../shared/nav4.ts';
import {ACTIVE, DIS, MODE} from '../../shared/status-column.ts';
import {mapBoot, onArc} from '../states.ts';

defineScreen(import.meta.url, {
	title: 'NAV 4 after the change to OBS mode on the DME arc',
	boot: mapBoot(15),
	steps: async u => {
		await onArc(u);
		await showPage(u, 'NAV', 4);
		u.panel.obs();
		await u.ticks(12);
	},
	fields: [
		DIS,
		ACTIVE,
		MODE,
		BOTTOM,
		RANGE,
		{id: 'course-line', find: {map: true, draw: /^plain /, many: true}},
		waypointsField('D\\d{3}M|FAYCE|EMAME|YKM|RW27|KYKM'),
		AIRCRAFT,
	],
});
