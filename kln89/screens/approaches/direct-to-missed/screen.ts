import {defineScreen, showPage} from '../../../generator/api.ts';
import {ACTIVE, CRSR, DIS, MODE, PROMPT} from '../../shared/status-column.ts';
import {BOOT, pastMap} from '../states.ts';

defineScreen(import.meta.url, {
	title: 'The Direct To page with the first waypoint of the missed approach',
	boot: BOOT,
	steps: async u => {
		await pastMap(u);
		await showPage(u, 'NAV', 1);
		u.panel.directTo();
		await u.ticks(4);
	},
	fields: [
		{id: 'title', find: {re: /DIRECT TO:/, area: 'P'}},
		{id: 'ident', find: {re: /CORER/, area: 'P'}},
		DIS,
		ACTIVE,
		PROMPT,
		MODE,
		CRSR,
	],
});
