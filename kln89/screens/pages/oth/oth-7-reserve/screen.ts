import {defineScreen, showPage} from '../../../../generator/api.ts';
import {boot, FUEL_XML} from '../../../shared/fuel-air-data.ts';
import {fly} from '../../../shared/kpdx-ksea.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';
defineScreen(import.meta.url, {
	title: 'OTH 7, fuel reserve and extra fuel',
	boot: boot(FUEL_XML),
	steps: async u => {
		await fly(u);
		await showPage(u, 'OTH', 7);
		u.panel.inner(1);
		await u.ticks(4);
	},
	fields: [
		{id: 'destination', find: {re: /.KSEA/, area: 'P', row: 0}},
		{id: 'unit', find: {re: /GAL/, area: 'P', row: 0}},
		{id: 'reserve', find: {re: /Fuel Reserv:\d+/, area: 'P', row: 1}},
		{id: 'extra', find: {re: /Extra Fuel +\d+/, area: 'P', row: 2}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
