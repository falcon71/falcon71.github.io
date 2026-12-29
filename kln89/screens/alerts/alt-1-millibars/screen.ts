import {defineScreen, place, setting, wait} from '../../../generator/api.ts';
import {ACTIVE, CRSR, DIS, MODE} from '../../shared/status-column.ts';

// SET 8 set to millibars
defineScreen(import.meta.url, {
	title: 'ALT 1 page with the baro setting in millibars',
	boot: {position: place('KSEA'), storage: {[setting('baroUnit')]: 'mB'}},
	steps: async u => {
		u.panel.alt();
		await wait(2000);
	},
	fields: [
		{id: 'baro', find: {re: /BARO: *\d+mB/, area: 'P'}},
		{id: 'msa', find: {re: /MSA +\d+ft/, area: 'P'}},
		{id: 'esa', find: {re: /ESA +\S+ft/, area: 'P'}},
		DIS,
		ACTIVE,
		MODE,
		CRSR,
	],
});
