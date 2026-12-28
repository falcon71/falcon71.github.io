import {defineScreen} from '../../../generator/api.ts';
import {COURSE_ON_UNIT} from '../../shared/course-on-unit.ts';
import {BOOT, fly} from '../../shared/kpdx-ksea.ts';
import {DIS, GS, MODE, PAGE} from '../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'NAV 1 after the change from OBS mode back to leg mode',
	boot: {...BOOT, panelXml: COURSE_ON_UNIT},
	steps: async u => {
		await fly(u);
		// The button puts the cursor on the course: 3 degrees to the right of the leg's
		u.panel.obs();
		await u.ticks(4);
		u.panel.inner(3);
		await u.ticks(4);
		u.panel.crsr();
		await u.ticks(8);
		u.panel.obs();
		await u.ticks(8);
	},
	fields: [
		{id: 'from', find: {area: 'P', row: 0, from: 0, to: 7}},
		{id: 'arrow', find: {re: /\u25B6/, area: 'P', row: 0}},
		{id: 'to', find: {re: /KSEA/, area: 'P', row: 0}},
		{id: 'cdi', find: {re: />\s+[\uE030-\uE1FF]+/, area: 'P', row: 1}},
		{id: 'dtk', find: {re: /DTK \d+\u00B0/, area: 'P'}},
		{id: 'tk', find: {re: /(?<= )TK \d+\u00B0/, area: 'P'}},
		{id: 'brg', find: {re: />\d+\u00B0To/, area: 'P'}},
		{id: 'ete', find: {re: /\d+:\d\d/, area: 'P', row: 3}},
		DIS,
		GS,
		MODE,
		PAGE,
	],
});
