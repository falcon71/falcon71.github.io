import {defineScreen, showPage} from '../../../generator/api.ts';
import {DIS, GS, MODE, PAGE} from '../../shared/status-column.ts';
import {BOOT, pastMap} from '../states.ts';

defineScreen(import.meta.url, {
	title: 'NAV 1 past the missed approach point',
	boot: BOOT,
	steps: async u => {
		await pastMap(u);
		await showPage(u, 'NAV', 1);
		await u.ticks(4);
	},
	fields: [
		{id: 'from', find: {re: /[A-Z0-9]+(?= +\u25B6)/, area: 'P', row: 0}},
		{id: 'arrow', find: {re: /\u25B6/, area: 'P', row: 0}},
		{id: 'to', find: {re: /RW17m/, area: 'P', row: 0}},
		{id: 'cdi', find: {re: />\s+[\uE030-\uE1FF]+/, area: 'P', row: 1}},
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
