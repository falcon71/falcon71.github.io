import {defineScreen} from '../../../generator/api.ts';
import {directToKtiw, flyAlong, tut1Boot} from '../../shared/tut1.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'NAV 2 en route, 40 NM from Friday Harbor',
	boot: tut1Boot,
	steps: async u => {
		const aircraft = await directToKtiw(u);
		u.panel.inner(1);
		await u.ticks();
		// NAV 2 looks for the nearby VOR again every few seconds
		await flyAlong(aircraft, 40, 20);
	},
	fields: [
		{id: 'title', find: {re: />PRESENT POSN/, area: 'P', row: 0}},
		{id: 'ref', find: {re: /Ref: +\S+/, area: 'P', row: 2}},
		{id: 'radial', find: {re: /\d{3}\u00B0Fr/, area: 'P', row: 3}},
		{id: 'distance', find: {re: /[\d.]+nm/, area: 'P', row: 3}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
