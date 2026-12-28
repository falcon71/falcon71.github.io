import {defineScreen, place, showPage} from '../../../../generator/api.ts';
import {showAirport} from '../../../shared/apt-pages.ts';
import {DIS, ACTIVE, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'APT 6 page with airport remarks',
	boot: {position: place('KSEA')},
	steps: async u => {
		await showAirport(u, 'KTIW');
		await showPage(u, 'APT', 6);
		u.panel.crsr();
		// The four cells of the identifier, then the first line
		u.panel.outer(4);
		await u.ticks();
		u.panel.keyboard();
		u.panel.type('BRUNCH');
		await u.ticks();
		u.panel.keyboard();
		u.panel.ent();
		await u.ticks(4);
		u.panel.crsr();
		await u.ticks(4);
	},
	fields: [
		{id: 'ident', find: {re: /KTIW/, area: 'P', row: 0}},
		{id: 'remark', find: {area: 'P', row: 1}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
