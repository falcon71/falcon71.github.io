import {defineScreen} from '../../../generator/api.ts';
import {directToKtiw, flyAlong, tut1Boot} from '../../shared/tut1.ts';
import {DIS, GS, MODE, PAGE} from '../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'NAV 1 en route, 40 NM from Friday Harbor',
	boot: tut1Boot,
	steps: async u => {
		const aircraft = await directToKtiw(u);
		await flyAlong(aircraft, 40);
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
