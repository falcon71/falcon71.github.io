import {defineScreen, place, setting, showPage, wait} from '../../../../generator/api.ts';
import {DIS, ACTIVE, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'CAL 3, no alarm set',
	boot: {position: place('KPDX'), start: new Date('2026-06-01T20:00:00Z'), storage: {[setting('timezone')]: 12}},
	steps: async u => {
		await showPage(u, 'CAL', 3);
		await wait(25 * 60000);
		await u.ticks(4);
	},
	fields: [
		{id: 'zone', find: {re: /Time +[A-Z]{3}/, area: 'P', row: 0}},
		{id: 'time', find: {re: /\d{4}/, area: 'P', row: 0}},
		{id: 'alarm', find: {re: /Alarm at: +[-\d]{4}/, area: 'P', row: 1}},
		{id: 'in', find: {re: /in: +\S+/, area: 'P', row: 2}},
		{id: 'elapsed', find: {re: /Elapsed +\d+:\d\d/, area: 'P', row: 3}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
