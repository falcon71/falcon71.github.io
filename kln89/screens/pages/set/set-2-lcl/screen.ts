import {defineScreen, place, setting, showPage} from '../../../../generator/api.ts';
import {ACTIVE, CRSR, DIS, MODE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'SET 2 page with the zone LCL',
	boot: {position: place('KSEA'), storage: {[setting('timezone')]: 19, [setting('localTimeOffset')]: 330}},
	steps: async u => {
		await showPage(u, 'SET', 2);
		u.panel.crsr();
		// From the zone to the offset
		u.panel.outer(1);
		await u.ticks();
	},
	fields: [
		{id: 'date', find: {re: /DATE .{9}/, area: 'P', row: 0}},
		{id: 'time', find: {re: /TIME \d{4}/, area: 'P', row: 1}},
		{id: 'seconds', find: {re: /(?<=TIME \d{4}:)\d\d/, area: 'P', row: 1}},
		{id: 'zone', find: {re: /[A-Z]{3}$/, area: 'P', row: 1}},
		{id: 'offset', find: {re: /Local=UTC[+-]\d\d:\d\d/, area: 'P', row: 2}},
		{id: 'magvar', find: {re: /Mag Var: >\S+/, area: 'P'}},
		DIS,
		ACTIVE,
		MODE,
		CRSR,
	],
});
