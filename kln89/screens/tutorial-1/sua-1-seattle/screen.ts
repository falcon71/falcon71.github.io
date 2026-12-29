import {defineScreen} from '../../../generator/api.ts';
import {directToKtiw, flyAlong, tut1Boot} from '../../shared/tut1.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'SUA 1 with the Seattle Class B, 40 NM from Friday Harbor',
	boot: tut1Boot,
	steps: async u => {
		const aircraft = await directToKtiw(u);
		// The unit renews the list about every 15 seconds. The extract has no prohibited area P-51, so the Class B is the nearest
		await flyAlong(aircraft, 40, 40);
		u.panel.nrst();
		await u.ticks();
		// Five steps from APT? to SUA?
		u.panel.outer(5);
		await u.ticks();
		u.panel.ent();
		await u.ticks(4);
	},
	fields: [
		{id: 'name', find: {area: 'P', row: 0}},
		{id: 'type', find: {re: /CL B/, area: 'P', row: 1}},
		{id: 'rank', find: {re: /1/, area: 'P', row: 1}},
		{id: 'limits', find: {re: /Below \d+ft/, area: 'P', row: 2}},
		{id: 'bearing', find: {re: /\d+°/, area: 'P', row: 3}},
		{id: 'arrow', find: {re: /[↑→↓←]/, area: 'P', row: 3}},
		{id: 'distance', find: {re: /[\d.]+nm/, area: 'P', row: 3}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
