import {defineScreen, showPage} from '../../../generator/api.ts';
import {DIS, GS, MODE, PAGE} from '../../shared/status-column.ts';
import {EN_ROUTE_BOOT, onArc} from '../states.ts';

defineScreen(import.meta.url, {
	title: 'NAV 1 on the DME arc',
	boot: EN_ROUTE_BOOT,
	steps: async u => {
		await onArc(u);
		await showPage(u, 'NAV', 1);
		await u.ticks(4);
	},
	fields: [
		{id: 'from', find: {re: /D\d{3}M/, area: 'P', row: 0}},
		{id: 'arrow', find: {re: /\u25B6/, area: 'P', row: 0}},
		{id: 'to', find: {re: /FAYCE/, area: 'P', row: 0}},
		{id: 'cdi', find: {re: />\s+[\uE030-\uE1FF]+/, area: 'P', row: 1}},
		{id: 'dtk', find: {re: /DTK +\d+\u00B0/, area: 'P'}},
		{id: 'tk', find: {re: /(?<= )TK +\d+\u00B0/, area: 'P'}},
		{id: 'brg', find: {re: />\s*\d+\u00B0To/, area: 'P'}},
		{id: 'ete', find: {re: /\d+:\d\d/, area: 'P', row: 3}},
		DIS,
		GS,
		MODE,
		PAGE,
	],
});
