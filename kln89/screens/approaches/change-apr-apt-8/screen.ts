import {defineScreen, showPage} from '../../../generator/api.ts';
import {showAirport} from '../../shared/apt-pages.ts';
import {ACTIVE, CRSR, DIS, MODE, PROMPT} from '../../shared/status-column.ts';
import {BOOT, loadRnav17} from '../states.ts';

// The APT pages show KSEA before the ENT, so that APT 8 of KOLM shows where the airport came from
defineScreen(import.meta.url, {
	title: 'APT 8 after CHANGE APPR?',
	boot: BOOT,
	steps: async u => {
		await loadRnav17(u);
		await showAirport(u, 'KSEA');
		await showPage(u, 'FPL', 0);
		u.panel.crsr();
		await u.ticks(4);
		// Up to the first waypoint, then down over the title of the column to the header
		u.panel.outer(-20);
		await u.ticks(4);
		u.panel.outer(2);
		await u.ticks(4);
		u.panel.ent();
		await u.ticks(8);
	},
	fields: [
		{id: 'airport', find: {re: /KOLM/, area: 'P', row: 0}},
		{id: 'heading', find: {re: /IAP/, area: 'P', row: 0}},
		{id: 'loaded', find: {re: /1 RNAV +17/, area: 'P'}},
		{id: 'list', find: [{area: 'P', row: 2}, {area: 'P', row: 3}]},
		DIS,
		ACTIVE,
		PROMPT,
		MODE,
		CRSR,
	],
});
