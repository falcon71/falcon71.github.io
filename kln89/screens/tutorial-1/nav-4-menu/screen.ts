import {defineScreen} from '../../../generator/api.ts';
import {directToKtiw, flyAlong, turnMapToTrackUp, tut1Boot} from '../../shared/tut1.ts';
import {ACTIVE, DIS, MODE} from '../../shared/status-column.ts';
import {AIRCRAFT, BOTTOM, showNav4, waypointsField} from '../../shared/nav4.ts';

defineScreen(import.meta.url, {
	title: 'NAV 4 with the pop-up menu open and actual track up chosen',
	boot: tut1Boot,
	steps: async u => {
		const aircraft = await directToKtiw(u);
		await flyAlong(aircraft, 40);
		await showNav4(u);
		await turnMapToTrackUp(u);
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
		waypointsField('KTIW'),
		AIRCRAFT,
	],
});
