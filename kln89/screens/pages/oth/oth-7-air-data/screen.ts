import {defineScreen, showPage} from '../../../../generator/api.ts';
import {boot, AIR_DATA_XML, flyWithAirData} from '../../../shared/fuel-air-data.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';
defineScreen(import.meta.url, {
	title: 'OTH 7 of an installation with an air data system and no fuel management system',
	boot: boot(AIR_DATA_XML),
	steps: async u => {
		await flyWithAirData(u);
		await showPage(u, 'OTH', 7);
		await u.ticks(4);
	},
	fields: [
		{id: 'tas', find: {re: /TAS +\d+kt/, area: 'P', row: 0}},
		{id: 'mach', find: {re: /Mach +\S+/, area: 'P', row: 1}},
		{id: 'component', find: {re: /(Head|Tail)wind +\d+kt/, area: 'P', row: 2}},
		{id: 'wind', find: {re: /Wind .+kt/, area: 'P', row: 3}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
