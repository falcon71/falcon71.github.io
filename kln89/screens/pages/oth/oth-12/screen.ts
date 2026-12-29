import {defineScreen, showPage} from '../../../../generator/api.ts';
import {boot, BOTH_XML, flyWithAirData} from '../../../shared/fuel-air-data.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';
defineScreen(import.meta.url, {
	title: 'OTH 12, temperatures and altitudes',
	boot: boot(BOTH_XML),
	steps: async u => {
		await flyWithAirData(u);
		await showPage(u, 'OTH', 12);
		await u.ticks(4);
	},
	fields: [
		{id: 'sat', find: {re: /SAT +\S+/, area: 'P', row: 0}},
		{id: 'tat', find: {re: /TAT +\S+/, area: 'P', row: 1}},
		{id: 'prs', find: {re: /Prs +\d+ft/, area: 'P', row: 2}},
		{id: 'den', find: {re: /Den +\d+ft/, area: 'P', row: 3}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
