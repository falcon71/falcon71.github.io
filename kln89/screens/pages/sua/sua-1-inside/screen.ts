import {defineScreen, place, wait} from '../../../../generator/api.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'SUA 1 page inside a special use airspace',
	boot: {position: place('KSEA')},
	steps: async u => {
		await wait(40000);
		u.panel.nrst();
		await u.ticks(4);
		u.panel.outer(5);
		await u.ticks(4);
		u.panel.ent();
		await u.ticks(8);
	},
	fields: [
		{id: 'name', find: {area: 'P', row: 0}},
		{id: 'type', find: {re: /CL B/, area: 'P', row: 1}},
		{id: 'rank', find: {re: /1/, area: 'P', row: 1}},
		{id: 'limits', find: {re: /Below \d+ft/, area: 'P', row: 2}},
		{id: 'inside', find: {re: /\*A\/C INSIDE SUA\*/, area: 'P', row: 3}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
