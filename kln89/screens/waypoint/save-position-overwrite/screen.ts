import {defineScreen, showPage} from '../../../generator/api.ts';
import {HOME, storeHome} from '../../shared/user-waypoints.ts';
import {ACTIVE, CRSR, DIS, MODE, PROMPT} from '../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'The question to overwrite a user waypoint',
	boot: {position: HOME},
	steps: async u => {
		await storeHome(u);
		await showPage(u, 'NAV', 2);
		u.panel.ent();
		await u.ticks(4);
		u.panel.keyboard();
		u.panel.type('HOME');
		await u.ticks();
		u.panel.keyboard();
		u.panel.ent();
		await u.ticks(4);
	},
	fields: [
		{id: 'title', find: {re: /Save WPT at/, area: 'P'}},
		{id: 'lat', find: {re: /[NS] *\d+°[\d.]+'/, area: 'P'}},
		{id: 'lon', find: {re: /[EW] *\d+°[\d.]+'/, area: 'P'}},
		{id: 'overwrite', find: {re: /Overwrite:.*\?/, area: 'P'}},
		DIS,
		ACTIVE,
		PROMPT,
		MODE,
		CRSR,
	],
});
