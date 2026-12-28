import {defineScreen} from '../../../generator/api.ts';
import {ACTIVE, CRSR, DIS, MODE, PROMPT} from '../../shared/status-column.ts';
import {BOOT, loadRnav17, rnav17Waypoints} from '../states.ts';

defineScreen(import.meta.url, {
	title: 'APT 8: the question to replace the approach',
	boot: BOOT,
	steps: async u => {
		await loadRnav17(u);
		await rnav17Waypoints(u);
		u.panel.ent();
		await u.ticks(8);
	},
	fields: [
		{id: 'title', find: {re: /RNAV +17 +KOLM/, area: 'P', row: 0}},
		{id: 'question', find: [{area: 'P', row: 1}, {area: 'P', row: 2}]},
		{id: 'approve', find: {re: /APPROVE\?/, area: 'P'}},
		DIS,
		ACTIVE,
		PROMPT,
		MODE,
		CRSR,
	],
});
