import {defineScreen} from '../../../generator/api.ts';
import {DIS, GS, MODE, PAGE} from '../../shared/status-column.ts';
import {legModeToTiton, tut2Boot} from '../../shared/tut2.ts';

defineScreen(import.meta.url, {
	title: 'NAV 1 in leg mode on the leg from YKM to TITON',
	boot: tut2Boot,
	steps: legModeToTiton,
	fields: [
		{id: 'from', find: {re: /[A-Z0-9]+(?= +\u25B6)/, area: 'P', row: 0}},
		{id: 'arrow', find: {re: /\u25B6/, area: 'P', row: 0}},
		{id: 'to', find: {re: /TITON/, area: 'P', row: 0}},
		{id: 'cdi', find: {re: />\s+[\uE030-\uE1FF]+/, area: 'P', row: 1}},
		{id: 'dtk', find: {re: /DTK +\d+\u00B0/, area: 'P'}},
		{id: 'tk', find: {re: /(?<= )TK +\d+\u00B0/, area: 'P'}},
		{id: 'brg', find: {re: />\s*\d+\u00B0To/, area: 'P'}},
		{id: 'ete', find: {re: /\d*:\d\d$/, area: 'P', row: 3}},
		DIS,
		GS,
		MODE,
		PAGE,
	],
});
