import {defineScreen} from '../../../../generator/api.ts';
import {BOOT, flyAndShow} from '../states.ts';
import {ACTIVE, CRSR, DIS, MODE, PROMPT} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'The question to copy FPL 0 into an empty flight plan',
	boot: BOOT,
	steps: async u => {
		await flyAndShow(u, 2);
		u.panel.crsr();
		await u.ticks();
		// The cursor comes on the blank waypoint position; one step back is the question
		u.panel.outer(-1);
		await u.ticks();
	},
	fields: [
		{id: 'load', find: {re: /Copy FPL 0\?/, area: 'P'}},
		{id: 'column', find: {re: />Dis/, area: 'P'}},
		{id: 'blank', find: {re: /1:_____/, area: 'P'}},
		DIS,
		ACTIVE,
		PROMPT,
		MODE,
		CRSR,
	],
});
