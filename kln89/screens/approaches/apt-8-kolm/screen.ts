import {defineScreen} from '../../../generator/api.ts';
import {apt8} from '../../shared/apt-7-8.ts';
import {DIS, GS, MODE, PAGE} from '../../shared/status-column.ts';
import {BOOT, flyStart} from '../states.ts';

defineScreen(import.meta.url, {
	title: 'APT 8 with the approaches of KOLM',
	boot: BOOT,
	steps: async u => {
		await flyStart(u);
		await apt8(u, 'KOLM');
	},
	fields: [
		{id: 'ident', find: {re: /\u25B6KOLM +IAP/, area: 'P', row: 0}},
		{id: 'approaches', find: [{re: /1 RNAV +17/, area: 'P'}, {re: /2 RNAV +35/, area: 'P'}]},
		{id: 'last', find: {re: /3 VOR +35/, area: 'P'}},
		DIS,
		GS,
		MODE,
		PAGE,
	],
});
