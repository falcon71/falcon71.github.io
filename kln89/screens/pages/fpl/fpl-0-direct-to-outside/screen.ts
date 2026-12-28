import {defineScreen, ADJUST_COURSE_DELAY, answerMessages, showPage, wait} from '../../../../generator/api.ts';
import {BOOT, fly} from '../states.ts';
import {showAirport} from '../../../shared/apt-pages.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'FPL 0 during a direct-to to a waypoint outside the flight plan',
	boot: BOOT,
	steps: async u => {
		await fly(u);
		await showAirport(u, 'KTIW');
		u.panel.directTo();
		await u.ticks(4);
		u.panel.ent();
		await wait(ADJUST_COURSE_DELAY + 2000);
		await answerMessages(u);
		await showPage(u, 'FPL', 0);
	},
	fields: [
		{id: 'plan', find: [{re: /1:KPDX/, area: 'P'}, {re: /2:KOLM/, area: 'P'}, {re: /3:KSEA/, area: 'P'}, {re: /4:_____/, area: 'P'}]},
		{id: 'column', find: {re: />Dis/, area: 'P'}},
		{id: 'values', find: [{re: /\S+$/, area: 'P', row: 1}, {re: /\S+$/, area: 'P', row: 2}]},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
