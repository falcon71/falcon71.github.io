import {defineScreen, facility, savedFlightplan, showPage} from '../../../../generator/api.ts';
import {BOOT, fly} from '../../../shared/kpdx-ksea.ts';
import {ACTIVE, CRSR, DIS, MODE, PROMPT} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'FPL 0 with the question to delete a waypoint',
	boot: {...BOOT, storage: savedFlightplan(0, [facility('KPDX'), facility('KOLM'), facility('KSEA')])},
	steps: async u => {
		await fly(u);
		await showPage(u, 'FPL', 0);
		u.panel.crsr();
		// The cursor starts on the title of the column at the top right; one step of the outer knob moves it to KOLM
		u.panel.outer(1);
		u.panel.clr();
		await u.ticks();
	},
	fields: [
		{id: 'column', find: {re: />Dis/, area: 'P'}},
		// The symbol on the first row is the tail of the active leg symbol
		{id: 'plan', find: [{re: /\u250C ?1:KPDX/, area: 'P'}, {re: /3:KSEA/, area: 'P'}, {re: /4:_____/, area: 'P'}]},
		{id: 'question', find: {re: /Del KOLM {2}\?/, area: 'P'}},
		{id: 'values', find: [{re: /\d+$/, area: 'P', row: 1}, {re: /\d+$/, area: 'P', row: 2}]},
		DIS,
		ACTIVE,
		PROMPT,
		MODE,
		CRSR,
	],
});
