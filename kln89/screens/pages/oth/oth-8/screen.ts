import {defineScreen, showPage} from '../../../../generator/api.ts';
import {boot, FUEL_XML} from '../../../shared/fuel-air-data.ts';
import {fly} from '../../../shared/kpdx-ksea.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';
defineScreen(import.meta.url, {
	title: 'OTH 8, endurance and range',
	boot: boot(FUEL_XML),
	steps: async u => {
		await fly(u);
		await showPage(u, 'OTH', 8);
		await u.ticks(4);
	},
	fields: [
		{id: 'reserve', find: {re: /Fuel Reserv:\d+/, area: 'P', row: 0}},
		{id: 'endurance', find: {re: /Endurance +\S+/, area: 'P', row: 1}},
		{id: 'range', find: {re: /Range +\d+nm/, area: 'P', row: 2}},
		{id: 'efficiency', find: {re: /NM\/GAL +\S+/, area: 'P', row: 3}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
