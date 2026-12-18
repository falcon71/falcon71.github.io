import {CALC_TICK, defineScreen, setting} from '../../../generator/api.ts';
import {BOOT, fly} from '../../shared/kpdx-ksea.ts';

defineScreen(import.meta.url, {
	title: 'Lorem ipsum',
	// At 100 NM both airports are on the map with their labels whole; at 80 NM the map's edges cut the labels
	boot: {...BOOT, storage: {...BOOT.storage, [setting('nav4Range')]: 100}},
	steps: async u => {
		await fly(u);
		u.panel.inner(3);
		await u.ticks(2 * CALC_TICK);
	},
	fields: [
		// The large digits of the distance (U+FF10 to U+FF19) and its unit
		{id: 'dis', find: {re: /[\uFF10-\uFF19.]+nm/, area: 'S'}},
		{id: 'active', find: {re: /KSEA/, area: 'S'}},
		{id: 'mode', find: {re: /Leg/, area: 'S'}},
		{id: 'gs', find: {re: />\d+kt/, area: 'S'}},
		{id: 'range', find: {re: /\d+/, area: 'M', row: 3}},
		{id: 'route', find: {map: true, draw: /^plain KPDX KSEA$/}},
		// The squares of the waypoints (U+25A0)
		{id: 'waypoints', find: {map: true, draw: /^icon \u25A0 /, many: true}},
		{id: 'labels', find: {map: true, draw: /^label /, many: true}},
		// The diamond of the aircraft (U+25C6)
		{id: 'aircraft', find: {map: true, draw: /^icon \u25C6 /}},
	],
});
