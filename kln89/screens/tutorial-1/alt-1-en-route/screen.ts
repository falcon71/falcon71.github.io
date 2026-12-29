import {defineScreen, wait} from '../../../generator/api.ts';
import {directToKtiw, flyAlong, tut1Boot} from '../../shared/tut1.ts';
import {ACTIVE, CRSR, DIS, MODE} from '../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'ALT 1 en route, 40 NM from Friday Harbor',
	boot: tut1Boot,
	steps: async u => {
		const aircraft = await directToKtiw(u);
		await flyAlong(aircraft, 40);
		u.panel.alt();
		await wait(2000);
	},
	fields: [
		{id: 'baro', find: {re: /BARO:\S+/, area: 'P'}},
		{id: 'msa', find: {re: /MSA +\d+ft/, area: 'P'}},
		{id: 'esa', find: {re: /ESA +\d+ft/, area: 'P'}},
		DIS,
		ACTIVE,
		MODE,
		CRSR,
	],
});
