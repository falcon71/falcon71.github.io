import {defineScreen, place, showPage} from '../../../generator/api.ts';
import {loseFix} from '../../../../vendor/kln89/kln89/test/harness/pages';
import {ACTIVE, DIS} from '../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'A scratchpad message after a date that does not exist',
	boot: {position: place('KSEA')},
	steps: async u => {
		// Without a position the date of SET 2 can be entered
		loseFix(u.props());
		await showPage(u, 'SET', 2);
		u.panel.crsr();
		// 31, then FEB
		u.panel.inner(-1);
		u.panel.outer(1);
		u.panel.inner(2);
		await u.ticks();
		u.panel.ent();
		await u.ticks();
	},
	fields: [
		{id: 'scratchpad', find: [{area: 'S', row: 2}, {area: 'S', row: 3}]},
		{id: 'date', find: {re: /DATE \d\d [A-Z]{3} \d\d/, area: 'P'}},
		{id: 'time', find: {re: /TIME \d{4}/, area: 'P'}},
		{id: 'seconds', find: {re: /:\d\d(?= UTC)/, area: 'P'}},
		{id: 'zone', find: {re: /UTC/, area: 'P'}},
		{id: 'zonename', find: {area: 'P', row: 2}},
		{id: 'magvar', find: {re: /Mag Var: >Auto/, area: 'P'}},
		DIS,
		ACTIVE,
	],
});
