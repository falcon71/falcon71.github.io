import {defineScreen} from '../../../../generator/api.ts';
import {BOOT, fly} from '../../../shared/kpdx-ksea.ts';
import {DIS, GS, MODE, PAGE, PROMPT} from '../../../shared/status-column.ts';

// Also the screen in the drawing of the unit, on the home page and on Controls and display, which shows it without its fields
defineScreen(import.meta.url, {
	title: 'NAV 1, flying from KPDX to KSEA',
	boot: BOOT,
	steps: fly,
	fields: [
		{id: 'from', find: {re: /KPDX/, area: 'P', row: 0}},
		{id: 'arrow', find: {re: /\u25B6/, area: 'P', row: 0}},
		{id: 'to', find: {re: /KSEA/, area: 'P', row: 0}},
		// The > and the glyphs of the scale, the TO/FROM triangle and the bar (U+E030 to U+E1FF)
		{id: 'cdi', find: {re: />\s+[\uE030-\uE1FF]+/, area: 'P', row: 1}},
		{id: 'dtk', find: {re: /DTK \d+\u00B0/, area: 'P'}},
		{id: 'tk', find: {re: /(?<= )TK \d+\u00B0/, area: 'P'}},
		{id: 'brg', find: {re: />\d+\u00B0To/, area: 'P'}},
		{id: 'ete', find: {re: /\d+:\d\d/, area: 'P', row: 3}},
		DIS,
		GS,
		PROMPT,
		MODE,
		PAGE,
	],
});
