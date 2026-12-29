import {defineScreen} from '../../../generator/api.ts';
import {DIS, GS, MODE, PAGE, PROMPT} from '../../shared/status-column.ts';
import {descentArmed, tut2Boot} from '../../shared/tut2.ts';

defineScreen(import.meta.url, {
	title: 'NAV 1 past the descent point, with an unread message',
	keepMessages: true,
	boot: tut2Boot,
	steps: descentArmed,
	fields: [
		{id: 'from', find: {re: /[A-Z0-9]+(?= +\u25B6)/, area: 'P', row: 0}},
		{id: 'arrow', find: {re: /\u25B6/, area: 'P', row: 0}},
		{id: 'to', find: {re: /HUMPPi/, area: 'P', row: 0}},
		{id: 'cdi', find: {re: />\s+[\uE030-\uE1FF]+/, area: 'P', row: 1}},
		{id: 'dtk', find: {re: /DTK +\d+\u00B0/, area: 'P'}},
		{id: 'tk', find: {re: /(?<= )TK +\d+\u00B0/, area: 'P'}},
		{id: 'vnav', find: {re: />Vnv +\d+/, area: 'P'}},
		{id: 'ete', find: {re: /\d*:\d\d$/, area: 'P', row: 3}},
		DIS,
		GS,
		PROMPT,
		MODE,
		PAGE,
	],
});
