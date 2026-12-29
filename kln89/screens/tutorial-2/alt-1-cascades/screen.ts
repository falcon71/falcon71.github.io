import {defineScreen, wait} from '../../../generator/api.ts';
import {ACTIVE, CRSR, DIS, MODE} from '../../shared/status-column.ts';
import {pastChins, tut2Boot} from '../../shared/tut2.ts';

defineScreen(import.meta.url, {
	title: 'ALT 1 on the leg from CHINS to RADDY',
	boot: tut2Boot,
	steps: async u => {
		await pastChins(u, 8);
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
