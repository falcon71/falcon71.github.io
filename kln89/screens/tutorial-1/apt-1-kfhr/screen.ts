import {defineScreen} from '../../../generator/api.ts';
import {enterKfhr, tut1Boot} from '../../shared/tut1.ts';
import {ACTIVE, CRSR, DIS, MODE} from '../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'APT 1 with KFHR entered',
	boot: tut1Boot,
	steps: async u => {
		// The cursor stays on, on the last character the knobs set
		await enterKfhr(u);
		await u.ticks(4);
	},
	fields: [
		{id: 'ident', find: {re: /KFH(?=R)/, area: 'P', row: 0}},
		{id: 'char', find: {re: /(?<=KFH)R/, area: 'P', row: 0}},
		{id: 'elevation', find: {re: /\d+ft/, area: 'P', row: 0}},
		{id: 'name', find: {area: 'P', row: 1}},
		{id: 'city', find: {area: 'P', row: 2}},
		{id: 'country', find: {area: 'P', row: 3}},
		DIS,
		ACTIVE,
		MODE,
		CRSR,
	],
});
