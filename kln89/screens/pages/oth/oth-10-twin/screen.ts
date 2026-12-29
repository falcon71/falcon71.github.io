import {defineScreen, showPage} from '../../../../generator/api.ts';
import {boot, FUEL_XML, TWIN_VARS} from '../../../shared/fuel-air-data.ts';
import {fly} from '../../../shared/kpdx-ksea.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';
defineScreen(import.meta.url, {
	title: 'OTH 10, fuel used of a twin',
	boot: boot(FUEL_XML, TWIN_VARS),
	steps: async u => {
		await fly(u);
		await showPage(u, 'OTH', 10);
		await u.ticks(4);
	},
	fields: [
		{id: 'title', find: {re: /FUEL USED/, area: 'P', row: 0}},
		{id: 'unit', find: {re: /GAL/, area: 'P', row: 0}},
		{id: 'engines', find: [{re: /Engine 1 +\d+/, area: 'P'}, {re: /Engine 2 +\d+/, area: 'P'}]},
		{id: 'total', find: {re: /Total +\d+/, area: 'P'}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
