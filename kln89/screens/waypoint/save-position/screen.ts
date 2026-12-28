import {defineScreen, showPage} from '../../../generator/api.ts';
import {HOME} from '../../shared/user-waypoints.ts';
import {ACTIVE, CRSR, DIS, MODE, PROMPT} from '../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'The page that saves the present position',
	boot: {position: HOME},
	steps: async u => {
		await showPage(u, 'NAV', 2);
		u.panel.ent();
		await u.ticks(4);
	},
	fields: [
		{id: 'title', find: {re: /Save WPT at/, area: 'P'}},
		{id: 'lat', find: {re: /[NS] *\d+°[\d.]+'/, area: 'P'}},
		{id: 'lon', find: {re: /[EW] *\d+°[\d.]+'/, area: 'P'}},
		{id: 'ident', find: {re: /WPT Id:\S+/, area: 'P'}},
		DIS,
		ACTIVE,
		PROMPT,
		MODE,
		CRSR,
	],
});
