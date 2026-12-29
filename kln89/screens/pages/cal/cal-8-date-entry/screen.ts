import {defineScreen, facility, place, savedFlightplan, setting, showPage} from '../../../../generator/api.ts';
import {DIS, ACTIVE, PROMPT, MODE, CRSR} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'CAL 8 with the date being entered',
	boot: {position: place('KPDX'), storage: {...savedFlightplan(0, [facility('KPDX'), facility('KSEA')]), [setting('timezone')]: 12}},
	steps: async u => {
		await showPage(u, 'CAL', 8);
		u.panel.crsr();
		u.panel.outer(1);
		// The first step of the inner knob opens the entry, and the day takes its value from the next steps
		u.panel.inner(1);
		u.panel.inner(14);
		u.panel.outer(1);
		u.panel.inner(6);
		await u.ticks();
	},
	fields: [
		{id: 'wpt', find: {re: /KSEA/, area: 'P', row: 0}},
		{id: 'date', find: {re: /\d\d [A-Z_]{3} [\d_]{2}/, area: 'P', row: 1}},
		{id: 'zone', find: {re: /PDT/, area: 'P', row: 1}},
		{id: 'rise', find: {re: /SUNRISE +\S+/, area: 'P', row: 2}},
		{id: 'set', find: {re: /SUNSET +\S+/, area: 'P', row: 3}},
		DIS,
		ACTIVE,
		PROMPT,
		MODE,
		CRSR,
	],
});
