import {defineScreen, place, showPage} from '../../../../generator/api.ts';
import {typeIdent} from '../../../../../vendor/kln89/kln89/test/harness/identEntry';
import {ACTIVE, CRSR, DIS, MODE, PROMPT} from '../../../shared/status-column.ts';

// The destination KSEA entered on the ground, then the first click of the inner knob on the ETA
defineScreen(import.meta.url, {
	title: 'OTH 3, entering the ETA',
	boot: {position: place('KPDX')},
	steps: async u => {
		await showPage(u, 'OTH', 3);
		u.panel.crsr();
		await typeIdent(u, 'KSEA', 0, 18);
		u.panel.ent();
		await u.ticks(2);
		u.panel.ent();
		await u.ticks(2);
		u.panel.inner(1);
		await u.ticks(8);
	},
	fields: [
		{id: 'dest', find: {re: /RAIM @Dest:\S*/, area: 'P'}},
		{id: 'eta', find: {re: /ETA: +[\d:_-]+/, area: 'P'}},
		{id: 'zone', find: {re: /UTC/, area: 'P'}},
		{id: 'result', find: [{area: 'P', row: 2}, {area: 'P', row: 3}]},
		DIS,
		ACTIVE,
		PROMPT,
		MODE,
		CRSR,
	],
});
