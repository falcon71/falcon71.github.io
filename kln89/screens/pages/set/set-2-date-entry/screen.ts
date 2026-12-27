import {defineScreen, place, showPage} from '../../../../generator/api.ts';
import {loseFix} from '../../../../../vendor/kln89/kln89/test/harness/pages';
import {ACTIVE, CRSR, DIS, MODE, PROMPT} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'SET 2 with the date being entered',
	boot: {position: place('KSEA')},
	steps: async u => {
		// The unit searches for the satellites and has no position yet, and SET 2 takes a date only then
		loseFix(u.props());
		await showPage(u, 'SET', 2);
		u.panel.crsr();
		// The first step of the inner knob opens the entry, and the day takes its value from the next steps
		u.panel.inner(1);
		u.panel.inner(14);
		u.panel.outer(1);
		u.panel.inner(6);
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
		PROMPT,
		MODE,
		CRSR,
	],
});
