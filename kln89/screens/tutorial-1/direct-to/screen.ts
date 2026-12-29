import {defineScreen} from '../../../generator/api.ts';
import {enterKfhr, tut1Boot} from '../../shared/tut1.ts';
import {ACTIVE, CRSR, DIS, MODE, PROMPT} from '../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'The Direct To page offering Friday Harbor',
	boot: tut1Boot,
	steps: async u => {
		// KFHR is on APT 1, so the Direct To page offers it
		await enterKfhr(u);
		u.panel.crsr();
		await u.ticks(4);
		u.panel.directTo();
		await u.ticks(4);
	},
	fields: [
		{id: 'title', find: {re: /DIRECT TO:/, area: 'P', row: 0}},
		{id: 'ident', find: {re: /KFHR/, area: 'P', row: 2}},
		DIS,
		ACTIVE,
		PROMPT,
		MODE,
		CRSR,
	],
});
