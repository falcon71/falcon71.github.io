import {defineScreen} from '../../../generator/api.ts';
import {ACTIVE, CRSR, DIS, MODE, PROMPT} from '../../shared/status-column.ts';
import {BOOT, flyStart, rnav17Waypoints} from '../states.ts';

defineScreen(import.meta.url, {
	title: 'APT 8: the waypoints of RNAV 17 at KOLM',
	boot: BOOT,
	steps: async u => {
		await flyStart(u);
		await rnav17Waypoints(u);
	},
	fields: [
		{id: 'title', find: {re: /RNAV +17 +KOLM/, area: 'P', row: 0}},
		{id: 'iaf', find: {re: /1 CARROi/, area: 'P'}},
		{id: 'mahp', find: {re: /6 CETRAh/, area: 'P'}},
		{id: 'load', find: {re: /ADD TO FPL 0\?/, area: 'P'}},
		DIS,
		ACTIVE,
		PROMPT,
		MODE,
		CRSR,
	],
});
