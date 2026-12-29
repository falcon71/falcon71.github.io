import {defineScreen} from '../../../generator/api.ts';
import {DIS, GS, MODE, PAGE} from '../../shared/status-column.ts';
import {tut2Boot, vnavCountdown} from '../../shared/tut2.ts';

defineScreen(import.meta.url, {
	title: 'NAV 1 counting down to the descent point in its last line',
	boot: tut2Boot,
	steps: vnavCountdown,
	fields: [
		{id: 'from', find: {re: /[A-Z0-9]+(?= +\u25B6)/, area: 'P', row: 0}},
		{id: 'arrow', find: {re: /\u25B6/, area: 'P', row: 0}},
		{id: 'to', find: {re: /HUMPPi/, area: 'P', row: 0}},
		{id: 'cdi', find: {re: />\s+[\uE030-\uE1FF]+/, area: 'P', row: 1}},
		{id: 'dtk', find: {re: /DTK +\d+\u00B0/, area: 'P'}},
		{id: 'tk', find: {re: /(?<= )TK +\d+\u00B0/, area: 'P'}},
		{id: 'vnav', find: {re: />Vnv +\d+:\d\d/, area: 'P'}},
		{id: 'ete', find: {re: /\d*:\d\d$/, area: 'P', row: 3}},
		DIS,
		GS,
		MODE,
		PAGE,
	],
});
