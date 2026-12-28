import {defineScreen, facility, savedFlightplan, showPage} from '../../../generator/api.ts';
import {BOOT, fly} from '../../shared/kpdx-ksea.ts';
import {PLAN} from '../../shared/flight-plans.ts';
import {ACTIVE, CRSR, DIS, MODE, PROMPT} from '../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'A new row in front of a waypoint, with an identifier entered',
	boot: {...BOOT, storage: savedFlightplan(0, PLAN.map(facility))},
	steps: async u => {
		await fly(u);
		await showPage(u, 'FPL', 0);
		u.panel.crsr();
		// The cursor starts on the title of the column at the top right; one step of the outer knob moves it to KOLM
		u.panel.outer(1);
		await u.ticks();
		u.panel.keyboard();
		u.panel.type('KBFI');
		await u.ticks(4);
		u.panel.keyboard();
		await u.ticks();
	},
	fields: [
		{id: 'column', find: {re: />Dis/, area: 'P'}},
		{id: 'before', find: {re: /1:KPDX/, area: 'P'}},
		{id: 'entry', find: {re: /2:KBFI/, area: 'P'}},
		{id: 'after', find: [{re: /3:KOLM/, area: 'P'}, {re: /4:KSEA/, area: 'P'}]},
		{id: 'dashes', find: [{re: /----$/, area: 'P', row: 1}, {re: /----$/, area: 'P', row: 2}, {re: /----$/, area: 'P', row: 3}]},
		DIS,
		ACTIVE,
		PROMPT,
		MODE,
		CRSR,
	],
});
