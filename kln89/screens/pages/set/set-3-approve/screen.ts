import {defineScreen, place, showPage} from '../../../../generator/api.ts';
import {ACTIVE, CRSR, DIS, MODE, PROMPT} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'SET 3 page asking for approval',
	boot: {position: place('KSEA')},
	steps: async u => {
		await showPage(u, 'SET', 3);
		u.panel.crsr();
		u.panel.ent();
		await u.ticks();
	},
	fields: [
		{id: 'load', find: [{area: 'P', row: 0}, {area: 'P', row: 1}]},
		{id: 'approve', find: {re: /Approve\?/, area: 'P'}},
		DIS,
		PROMPT,
		ACTIVE,
		MODE,
		CRSR,
	],
});
