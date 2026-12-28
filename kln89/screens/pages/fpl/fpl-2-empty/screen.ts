import {defineScreen} from '../../../../generator/api.ts';
import {BOOT, flyAndShow} from '../states.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'An empty numbered flight plan',
	boot: BOOT,
	steps: u => flyAndShow(u, 2),
	fields: [
		{id: 'load', find: {re: /Copy FPL 0\?/, area: 'P'}},
		{id: 'blank', find: {re: /1:_____/, area: 'P'}},
		{id: 'column', find: {re: />Dis/, area: 'P'}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
