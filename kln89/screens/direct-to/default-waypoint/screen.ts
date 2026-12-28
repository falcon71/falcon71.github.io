import {defineScreen} from '../../../generator/api.ts';
import {BOOT, fly} from '../../shared/kpdx-ksea.ts';
import {ACTIVE, CRSR, DIS, MODE, PROMPT} from '../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'The Direct To page offering the active waypoint',
	// On the way from KPDX to KSEA, at NAV 1, which offers no waypoint of its own
	boot: BOOT,
	steps: async u => {
		await fly(u);
		u.panel.directTo();
		await u.ticks(4);
	},
	fields: [
		{id: 'title', find: {re: /DIRECT TO:/, area: 'P'}},
		{id: 'ident', find: {re: /KSEA/, area: 'P'}},
		DIS,
		ACTIVE,
		PROMPT,
		MODE,
		CRSR,
	],
});
