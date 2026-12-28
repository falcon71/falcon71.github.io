import {defineScreen, showPage, wait} from '../../../generator/api.ts';
import {DIS, GS, MODE, PAGE} from '../../shared/status-column.ts';
import {EN_ROUTE_BOOT, loadVor27} from '../states.ts';

defineScreen(import.meta.url, {
	title: 'A computed DME arc waypoint on ACT 2',
	boot: EN_ROUTE_BOOT,
	steps: async u => {
		await loadVor27(u);
		await showPage(u, 'ACT', 2);
		// The unit looks for the nearest VOR
		await wait(9000);
	},
	fields: [
		{id: 'arrow', find: {re: /\u25B6/, area: 'P', row: 0}},
		{id: 'number', find: {re: /2(?= D187M)/, area: 'P', row: 0}},
		{id: 'ident', find: {re: /D187Mi/, area: 'P', row: 0}},
		{id: 'type', find: {re: /T(?= *$)/, area: 'P', row: 0}},
		{id: 'ref', find: {re: /Ref: +YKM/, area: 'P'}},
		{id: 'rad', find: {re: /Rad: +[\d.]+\u00B0/, area: 'P'}},
		{id: 'dist', find: {re: /Dis: +[\d.]+nm/, area: 'P'}},
		DIS,
		GS,
		MODE,
		PAGE,
	],
});
