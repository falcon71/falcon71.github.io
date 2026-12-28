import {defineScreen, showPage} from '../../../generator/api.ts';
import {AIRCRAFT, BOTTOM, waypointsField} from '../../shared/nav4.ts';
import {ACTIVE, DIS, MODE} from '../../shared/status-column.ts';
import {mapBoot, onArc} from '../states.ts';

defineScreen(import.meta.url, {
	title: 'NAV 4 on the DME arc',
	boot: mapBoot(15),
	steps: async u => {
		await onArc(u);
		await showPage(u, 'NAV', 4);
		await u.ticks(8);
	},
	fields: [
		DIS,
		ACTIVE,
		MODE,
		BOTTOM,
		{id: 'range', find: {re: /^ *\d+(?= )/, area: 'M', row: 3}},
		{id: 'radial', find: {re: /\d{3}\u00B0/, area: 'M', row: 3}},
		{id: 'arc-label', find: {map: true, draw: /^fixed-label ARC$/}},
		{id: 'arc', find: {map: true, draw: /^arc .*(?<!dashed)$/}},
		{id: 'arc-skipped', find: {map: true, draw: /^arc .* dashed$/}},
		{id: 'legs', find: {map: true, draw: /^plain /, many: true}},
		waypointsField('D\\d{3}M|FAYCE|EMAME|YKM|RW27|KYKM'),
		AIRCRAFT,
	],
});
