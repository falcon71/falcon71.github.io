import {defineScreen, showPage} from '../../../../generator/api.ts';
import {boot, BOTH_NO_HEADING_XML, flyWithAirData} from '../../../shared/fuel-air-data.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';
defineScreen(import.meta.url, {
	title: 'OTH 11 without a heading input',
	boot: boot(BOTH_NO_HEADING_XML),
	steps: async u => {
		await flyWithAirData(u);
		await showPage(u, 'OTH', 11);
		await u.ticks(4);
	},
	fields: [
		{id: 'tas', find: {re: /TAS +\d+kt/, area: 'P', row: 0}},
		{id: 'mach', find: {re: /Mach +\S+/, area: 'P', row: 1}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
