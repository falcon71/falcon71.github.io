import {defineScreen, flyAircraft, place, pointFrom, wait} from '../../../../generator/api.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';

// 30 NM west-southwest of KSEA, flying east, outside the Seattle Class B
const POSITION = pointFrom(place('KSEA'), 240, 30);

defineScreen(import.meta.url, {
	title: 'SUA 1 page of the nearest special use airspace',
	boot: {position: POSITION},
	steps: async u => {
		flyAircraft({...POSITION, altitudeFt: 5500, groundspeedKt: 120, trackTrue: 90});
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
		{id: 'bearing', find: {re: /\d+°/, area: 'P', row: 3}},
		{id: 'arrow', find: {re: /[↑→↓←]/, area: 'P', row: 3}},
		{id: 'distance', find: {re: /[\d.]+nm/, area: 'P', row: 3}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
