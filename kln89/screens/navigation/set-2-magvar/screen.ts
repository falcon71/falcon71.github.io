import {defineScreen, place} from '../../../generator/api.ts';
import {ACTIVE, CRSR, DIS, MODE, PROMPT} from '../../shared/status-column.ts';
import {typeMagvar} from '../../shared/magvar-entry.ts';

defineScreen(import.meta.url, {
	title: 'SET 2 with a magnetic variation being entered',
	boot: {position: place('KSEA')},
	steps: typeMagvar,
	fields: [
		{id: 'date', find: {re: /DATE .{9}/, area: 'P', row: 0}},
		{id: 'time', find: {re: /TIME \d{4}/, area: 'P', row: 1}},
		{id: 'seconds', find: {re: /(?<=TIME \d{4}:)\d\d/, area: 'P', row: 1}},
		{id: 'zone', find: {re: /[A-Z]{3}$/, area: 'P', row: 1}},
		{id: 'zonename', find: {area: 'P', row: 2}},
		{id: 'magvar', find: {re: /Mag Var: ?>.+/, area: 'P'}},
		DIS,
		ACTIVE,
		PROMPT,
		MODE,
		CRSR,
	],
});
