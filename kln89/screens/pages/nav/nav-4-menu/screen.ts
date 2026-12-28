import {defineScreen} from '../../../../generator/api.ts';
import {fly} from '../../../shared/kpdx-ksea.ts';
import {AIRCRAFT, BOTTOM, nav4Boot, showNav4, waypointsField} from '../../../shared/nav4.ts';
import {ACTIVE, DIS, MODE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'NAV 4 with the pop-up menu open',
	boot: nav4Boot({nav4Range: 100}),
	steps: async u => {
		await fly(u);
		await showNav4(u);
		// CRSR, the outer knob to Menu?, ENT
		u.panel.crsr();
		await u.ticks(4);
		u.panel.outer(-1);
		await u.ticks(4);
		u.panel.ent();
		await u.ticks(8);
	},
	fields: [
		DIS,
		ACTIVE,
		MODE,
		BOTTOM,
		{id: 'sua', find: {re: /SUA: *\w+/, area: 'M'}},
		{id: 'vor', find: {re: /VOR: *\w+/, area: 'M'}},
		{id: 'apt', find: {re: /APT: *\w+/, area: 'M'}},
		{id: 'orientation', find: {re: /\S+/, area: 'M', row: 3}},
		{id: 'leg', find: {map: true, draw: /^plain /, many: true}},
		waypointsField('KPDX|KSEA'),
		AIRCRAFT,
	],
});
