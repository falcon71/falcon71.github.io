import {defineScreen} from '../../../generator/api.ts';
import {directToKtiw, flyAlong, tut1Boot} from '../../shared/tut1.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'The nearest airport, 60 NM from Friday Harbor',
	boot: tut1Boot,
	steps: async u => {
		const aircraft = await directToKtiw(u);
		// The unit renews the nearest lists about every 15 seconds
		await flyAlong(aircraft, 60, 40);
		u.panel.nrst();
		await u.ticks();
		u.panel.ent();
		await u.ticks(4);
	},
	fields: [
		{id: 'ident', find: {area: 'P', row: 0, from: 1, to: 6}},
		{id: 'rank', find: {re: /(?<= )1(?= )/, area: 'P', row: 0}},
		{id: 'elevation', find: {re: /\d+ft/, area: 'P', row: 0}},
		{id: 'name', find: {area: 'P', row: 1}},
		{id: 'length', find: {re: /\d+ft/, area: 'P', row: 2}},
		{id: 'surface', find: {re: /[A-Z]{3}/, area: 'P', row: 2}},
		{id: 'lighting', find: {re: /L/, area: 'P', row: 2}},
		{id: 'bearing', find: {re: />\d+\u00B0To/, area: 'P', row: 3}},
		{id: 'distance', find: {re: /[\d.]+nm/, area: 'P', row: 3}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
