import {defineScreen} from '../../../generator/api.ts';
import {ACTIVE, CRSR, DIS, MODE} from '../../shared/status-column.ts';
import {altBaro, tut2Boot} from '../../shared/tut2.ts';

defineScreen(import.meta.url, {
	title: 'ALT 1 with the cursor on the baro setting before the approach',
	boot: tut2Boot,
	steps: altBaro,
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
