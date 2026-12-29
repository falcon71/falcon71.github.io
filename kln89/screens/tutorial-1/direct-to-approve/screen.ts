import {defineScreen} from '../../../generator/api.ts';
import {enterKfhr, enterKtiw, tut1Boot} from '../../shared/tut1.ts';
import {ACTIVE, DIS, MODE, PAGE, PROMPT} from '../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'The waypoint page of Tacoma Narrows shown for approval',
	boot: tut1Boot,
	steps: async u => {
		await enterKfhr(u);
		u.panel.crsr();
		await u.ticks(4);
		await enterKtiw(u);
	},
	fields: [
		{id: 'ident', find: {re: /KTIW/, area: 'P', row: 0}},
		{id: 'elevation', find: {re: /\d+ft/, area: 'P', row: 0}},
		{id: 'name', find: {area: 'P', row: 1}},
		{id: 'city', find: {area: 'P', row: 2}},
		{id: 'country', find: {area: 'P', row: 3}},
		DIS,
		ACTIVE,
		PROMPT,
		MODE,
		PAGE,
	],
});
