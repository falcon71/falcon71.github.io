import {defineScreen, place, showPage} from '../../../../generator/api.ts';
import {ACTIVE, CRSR, DIS, MODE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'APT 1 page with the cursor on the identifier',
	boot: {position: place('KSEA')},
	steps: async u => {
		await showPage(u, 'APT', 1);
		u.panel.keyboard();
		u.panel.type('KSEA');
		await u.ticks(4);
		u.panel.keyboard();
		// A pilot who turns the cursor on finds it on the first character
		u.panel.crsr();
		u.panel.crsr();
		await u.ticks();
	},
	fields: [
		// The cursor stands on the first character of the identifier
		{id: 'ident', find: {re: /(?<=K)SEA/, area: 'P', row: 0}},
		{id: 'char', find: {re: /K/, area: 'P', row: 0}},
		{id: 'elevation', find: {re: /\d+ft/, area: 'P', row: 0}},
		{id: 'name', find: {area: 'P', row: 1}},
		{id: 'city', find: {area: 'P', row: 2}},
		{id: 'region', find: {area: 'P', row: 3}},
		DIS,
		ACTIVE,
		MODE,
		CRSR,
	],
});
