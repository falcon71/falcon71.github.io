import {defineScreen} from '../../../generator/api.ts';
import {BOOT, inTurn} from '../../shared/olm-turn.ts';
import {DIS, GS, MODE, PAGE, PROMPT} from '../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'NAV 1 in the transition at KOLM, before the unit sequences to KSEA',
	boot: BOOT,
	steps: inTurn,
	fields: [
		{id: 'leg', find: {area: 'P', row: 0}},
		// The > and the glyphs of the scale, the TO/FROM triangle and the bar (U+E030 to U+E1FF)
		{id: 'cdi', find: {re: />\s+[\uE030-\uE1FF]+/, area: 'P', row: 1}},
		{id: 'dtk', find: {re: /DTK +\d+\u00B0/, area: 'P'}},
		{id: 'tk', find: {re: /(?<= )TK +\d+\u00B0/, area: 'P'}},
		{id: 'brg', find: {re: />\d+\u00B0To/, area: 'P'}},
		{id: 'ete', find: {re: /\d*:\d\d/, area: 'P', row: 3}},
		DIS,
		GS,
		PROMPT,
		MODE,
		PAGE,
	],
});
