import {defineScreen, showPage} from '../../../../generator/api.ts';
import {BOOT, fly} from '../../../shared/kpdx-ksea.ts';
import {DIS, GS, MODE, PAGE, PROMPT} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'ACT page of an airport',
	// Flying the stored flight plan from KPDX to KSEA, so that KSEA is the active waypoint
	boot: BOOT,
	steps: async u => {
		await fly(u);
		await showPage(u, 'ACT', 1);
	},
	fields: [
		{id: 'arrow', find: {re: /▶/, area: 'P', row: 0}},
		{id: 'number', find: {re: /2(?= KSEA)/, area: 'P', row: 0}},
		{id: 'ident', find: {re: /KSEA/, area: 'P', row: 0}},
		{id: 'elevation', find: {re: /\d+ft/, area: 'P', row: 0}},
		{id: 'name', find: {area: 'P', row: 1}},
		{id: 'city', find: {area: 'P', row: 2}},
		{id: 'region', find: {area: 'P', row: 3}},
		DIS,
		GS,
		MODE,
		PAGE,
	],
});
