import {defineScreen, place, showPage} from '../../../../generator/api.ts';
import {ACTIVE, CRSR, DIS, MODE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'SET 2 page with the cursor on the time zone',
	boot: {position: place('KSEA')},
	steps: async u => {
		await showPage(u, 'SET', 2);
		// The unit has a position, so the cursor lands on the zone
		u.panel.crsr();
		await u.ticks();
	},
	fields: [
		{id: 'date', find: {re: /DATE .{9}/, area: 'P', row: 0}},
		{id: 'time', find: {re: /TIME \d{4}/, area: 'P', row: 1}},
		{id: 'seconds', find: {re: /(?<=TIME \d{4}:)\d\d/, area: 'P', row: 1}},
		{id: 'zone', find: {re: /[A-Z]{3}$/, area: 'P', row: 1}},
		{id: 'zonename', find: {area: 'P', row: 2}},
		{id: 'magvar', find: {re: /Mag Var: >\S+/, area: 'P'}},
		DIS,
		ACTIVE,
		MODE,
		CRSR,
	],
});
