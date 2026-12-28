import {defineScreen} from '../../../generator/api.ts';
import {AIRCRAFT, BOTTOM, waypointsField} from '../../shared/nav4.ts';
import {ACTIVE, DIS, MODE, PROMPT} from '../../shared/status-column.ts';
import {askMoveOnNav4, mapBoot} from '../states.ts';

defineScreen(import.meta.url, {
	title: 'MOVE? in the scanning window of NAV 4',
	boot: mapBoot(20),
	steps: async u => {
		await askMoveOnNav4(u);
	},
	fields: [
		DIS,
		ACTIVE,
		PROMPT,
		MODE,
		BOTTOM,
		{id: 'range', find: {re: /\d+/, area: 'M', row: 3}},
		{id: 'move', find: {re: /MOVE\?/, area: 'M', row: 3}},
		{id: 'arc', find: {map: true, draw: /^arc .*(?<!dashed)$/}},
		{id: 'arc-skipped', find: {map: true, draw: /^arc .* dashed$/}},
		{id: 'legs', find: {map: true, draw: /^plain /, many: true}},
		waypointsField('D\\d{3}M|FAYCE|EMAME|YKM|RW27|KYKM'),
		AIRCRAFT,
	],
});
