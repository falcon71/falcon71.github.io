import {defineScreen} from '../../../generator/api.ts';
import {approveKtiw, tut1Boot} from '../../shared/tut1.ts';
import {DIS, GS, MODE, PAGE} from '../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'NAV 1 after the direct-to, on the ground at Friday Harbor',
	boot: tut1Boot,
	steps: async u => {
		// Right after the approval, before the unit asks for the course of the external indicator with a message
		await approveKtiw(u);
	},
	fields: [
		{id: 'from', find: {re: /\S(?=\u25B6)/, area: 'P', row: 0}},
		{id: 'arrow', find: {re: /\u25B6/, area: 'P', row: 0}},
		{id: 'to', find: {re: /KTIW/, area: 'P', row: 0}},
		{id: 'cdi', find: {area: 'P', row: 1}},
		{id: 'dtk', find: {re: /DTK \d+\u00B0/, area: 'P'}},
		{id: 'tk', find: {re: /(?<= )TK \S+\u00B0/, area: 'P'}},
		{id: 'brg', find: {re: />\d+\u00B0To/, area: 'P'}},
		{id: 'ete', find: {re: /\S*:\S\S/, area: 'P', row: 3}},
		DIS,
		GS,
		MODE,
		PAGE,
	],
});
