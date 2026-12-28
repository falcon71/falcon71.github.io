import {defineScreen, place, pointFrom, wait} from '../../../../generator/api.ts';
import {ACTIVE, CRSR, DIS, MODE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'APT 1 page of a nearest airport with the cursor on the rank',
	// 3 NM east of KSEA
	boot: {position: pointFrom(place('KSEA'), 100, 3)},
	steps: async u => {
		await wait(20000);
		// The nearest airport by the menu, then the cursor on the rank, behind the four cells of the identifier
		u.panel.nrst();
		await u.ticks(4);
		u.panel.ent();
		await u.ticks(8);
		u.panel.crsr();
		await u.ticks(4);
		u.panel.outer(4);
		await u.ticks(4);
	},
	fields: [
		{id: 'ident', find: {re: /KSEA/, area: 'P', row: 0}},
		{id: 'rank', find: {re: /(?<=KSEA  )1/, area: 'P', row: 0}},
		{id: 'elevation', find: {re: /\d+ft/, area: 'P', row: 0}},
		{id: 'name', find: {area: 'P', row: 1}},
		{id: 'length', find: {re: /\d+ft/, area: 'P', row: 2}},
		{id: 'surface', find: {re: /HRD/, area: 'P', row: 2}},
		{id: 'lighting', find: {re: /L\w*(?= *$)/, area: 'P', row: 2}},
		{id: 'bearing', find: {re: />.*nm/, area: 'P', row: 3}},
		DIS,
		ACTIVE,
		MODE,
		CRSR,
	],
});
