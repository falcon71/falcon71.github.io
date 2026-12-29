import {defineScreen, place, showPage} from '../../../generator/api.ts';
import {ACTIVE, CRSR, DIS, MODE, PROMPT} from '../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'An empty flight plan with an identifier entered',
	boot: {position: place('KPDX')},
	steps: async u => {
		await showPage(u, 'FPL', 1);
		u.panel.crsr();
		u.panel.keyboard();
		u.panel.type('KPDX');
		await u.ticks(4);
		u.panel.keyboard();
		await u.ticks();
	},
	fields: [
		{id: 'copy', find: {re: /Copy FPL 0\?/, area: 'P'}},
		{id: 'entry', find: {re: /1:KPDX/, area: 'P'}},
		{id: 'blank', find: {re: /2:_____/, area: 'P'}},
		{id: 'column', find: {re: />Dis/, area: 'P'}},
		DIS,
		ACTIVE,
		PROMPT,
		MODE,
		CRSR,
	],
});
