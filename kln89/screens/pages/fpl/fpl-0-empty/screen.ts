import {defineScreen, showPage} from '../../../../generator/api.ts';
import {EMPTY_BOOT} from '../states.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'An empty FPL 0',
	boot: EMPTY_BOOT,
	steps: u => showPage(u, 'FPL', 0),
	fields: [
		{id: 'blank', find: {re: /1:_____/, area: 'P'}},
		{id: 'column', find: {re: />Dis/, area: 'P'}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
