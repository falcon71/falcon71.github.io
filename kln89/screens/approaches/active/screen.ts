import {defineScreen} from '../../../generator/api.ts';
import {DIS, GS, MODE, PAGE} from '../../shared/status-column.ts';
import {activeOnFinal, BOOT, nav1Scale} from '../states.ts';

defineScreen(import.meta.url, {
	title: 'NAV 1 on the approach to KOLM, active',
	boot: BOOT,
	steps: async u => {
		await activeOnFinal(u);
		await nav1Scale(u);
	},
	fields: [
		{id: 'from', find: {re: /[A-Z0-9]+(?= +\u25B6)/, area: 'P', row: 0}},
		{id: 'arrow', find: {re: /\u25B6/, area: 'P', row: 0}},
		{id: 'to', find: {re: /OPOYUf/, area: 'P', row: 0}},
		{id: 'scale', find: {re: />CDI Scale: ?[\d.]+nm/, area: 'P'}},
		{id: 'dtk', find: {re: /DTK +\d+\u00B0/, area: 'P'}},
		{id: 'tk', find: {re: /(?<= )TK +\d+\u00B0/, area: 'P'}},
		{id: 'brg', find: {re: />\s*\d+\u00B0To/, area: 'P'}},
		{id: 'ete', find: {re: /\d*:\d\d/, area: 'P', row: 3}},
		DIS,
		GS,
		MODE,
		PAGE,
	],
});
