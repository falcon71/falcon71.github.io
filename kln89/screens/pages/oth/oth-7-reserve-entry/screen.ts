import {defineScreen, showPage} from '../../../../generator/api.ts';
import {boot, FUEL_XML} from '../../../shared/fuel-air-data.ts';
import {fly} from '../../../shared/kpdx-ksea.ts';
import {ACTIVE, CRSR, DIS, MODE} from '../../../shared/status-column.ts';
defineScreen(import.meta.url, {
	title: 'OTH 7 with the cursor on the fuel reserve',
	boot: boot(FUEL_XML),
	steps: async u => {
		await fly(u);
		await showPage(u, 'OTH', 7);
		u.panel.inner(1);
		u.panel.crsr();
		// The inner knob steps the reserve from 5 to 8
		u.panel.inner(3);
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
		CRSR,
	],
});
