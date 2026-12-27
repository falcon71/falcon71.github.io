import {defineScreen, place} from '../../../generator/api.ts';
import {typeIdent} from '../../../../vendor/kln89/kln89/test/harness/identEntry';
import {ACTIVE, CRSR, DIS, MODE, PROMPT} from '../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'The Direct To page with an identifier waiting for ENT',
	boot: {position: place('KPDX')},
	steps: async u => {
		u.panel.directTo();
		await u.ticks();
		// The whole ident of an airport, turned with the knobs. The cursor stays on its last character.
		await typeIdent(u, 'KBFI', 2, 11);
	},
	fields: [
		{id: 'title', find: {re: /DIRECT TO:/, area: 'P'}},
		{id: 'ident', find: {re: /KBFI/, area: 'P'}},
		DIS,
		ACTIVE,
		PROMPT,
		MODE,
		CRSR,
	],
});
