import {defineScreen, showPage} from '../../../generator/api.ts';
import {showAirport} from '../../shared/apt-pages.ts';
import {ACTIVE, CRSR, DIS, MODE, PROMPT} from '../../shared/status-column.ts';
import {loadBangr9, PROCEDURES_BOOT} from '../states.ts';

// The APT pages show KBFI before the ENT, so that APT 7 of KSEA shows where the airport came from
defineScreen(import.meta.url, {
	title: 'APT 7 after CHANGE SID?',
	boot: PROCEDURES_BOOT,
	steps: async u => {
		await loadBangr9(u);
		await showAirport(u, 'KBFI');
		await showPage(u, 'FPL', 0);
		u.panel.crsr();
		await u.ticks(4);
		u.panel.outer(1);
		await u.ticks(4);
		u.panel.ent();
		await u.ticks(8);
	},
	fields: [
		{id: 'airport', find: {re: /KSEA/, area: 'P', row: 0}},
		{id: 'heading', find: {re: /SID/, area: 'P', row: 0}},
		{id: 'loaded', find: {re: /1 BANGR9/, area: 'P'}},
		{id: 'list', find: [{area: 'P', row: 2}, {area: 'P', row: 3}]},
		DIS,
		ACTIVE,
		PROMPT,
		MODE,
		CRSR,
	],
});
