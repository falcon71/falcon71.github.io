import {defineScreen} from '../../../generator/api.ts';
import {ACTIVE, CRSR, DIS, MODE, PROMPT} from '../../shared/status-column.ts';
import {BOOT, flyStart, rnav17Iafs} from '../states.ts';

defineScreen(import.meta.url, {
	title: 'APT 8: the IAFs of RNAV 17 at KOLM',
	boot: BOOT,
	steps: async u => {
		await flyStart(u);
		await rnav17Iafs(u);
	},
	fields: [
		{id: 'title', find: {re: /RNAV +17 +KOLM/, area: 'P', row: 0}},
		{id: 'label', find: {re: /IAF/, area: 'P', row: 1}},
		{id: 'carro', find: {re: /1 CARRO/, area: 'P'}},
		{id: 'iafs', find: {re: /2 OLM/, area: 'P'}},
		{id: 'last', find: {re: /4 WONKU/, area: 'P'}},
		DIS,
		ACTIVE,
		PROMPT,
		MODE,
		CRSR,
	],
});
