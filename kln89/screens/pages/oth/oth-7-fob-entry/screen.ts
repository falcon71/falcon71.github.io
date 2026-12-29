import {defineScreen, showPage} from '../../../../generator/api.ts';
import {boot, FOB_ENTERED_XML, SINGLE_VARS} from '../../../shared/fuel-air-data.ts';
import {fly} from '../../../shared/kpdx-ksea.ts';
import {ACTIVE, CRSR, DIS, MODE} from '../../../shared/status-column.ts';
defineScreen(import.meta.url, {
	title: 'OTH 7 with the cursor on the fuel on board',
	boot: boot(FOB_ENTERED_XML, SINGLE_VARS.map(v => v.name === 'FUEL TOTAL QUANTITY WEIGHT EX1' ? {...v, value: 228} : v)),
	steps: async u => {
		await fly(u);
		await showPage(u, 'OTH', 7);
		u.panel.crsr();
		await u.ticks(4);
	},
	fields: [
		{id: 'destination', find: {re: /.KSEA/, area: 'P', row: 0}},
		{id: 'unit', find: {re: /GAL/, area: 'P', row: 0}},
		{id: 'fob', find: {re: /Fuel OB.? +\d+/, area: 'P', row: 1}},
		{id: 'req', find: {re: /Fuel Req +\d+/, area: 'P', row: 2}},
		{id: 'ldg', find: {re: /Ldg Fuel OB +\d+/, area: 'P', row: 3}},
		DIS,
		ACTIVE,
		MODE,
		CRSR,
	],
});
