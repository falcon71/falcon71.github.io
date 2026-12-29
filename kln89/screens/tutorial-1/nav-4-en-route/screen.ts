import {defineScreen} from '../../../generator/api.ts';
import {directToKtiw, flyAlong, turnMapToTrackUp, tut1Boot} from '../../shared/tut1.ts';
import {ACTIVE, DIS, MODE} from '../../shared/status-column.ts';
import {AIRCRAFT, BOTTOM, RANGE, showNav4, waypointsField} from '../../shared/nav4.ts';

defineScreen(import.meta.url, {
	title: 'NAV 4 en route in actual track up, 40 NM from Friday Harbor',
	boot: tut1Boot,
	steps: async u => {
		const aircraft = await directToKtiw(u);
		await flyAlong(aircraft, 40);
		await showNav4(u);
		await turnMapToTrackUp(u);
		// CRSR closes the pop-up menu and turns the cursor off
		u.panel.crsr();
		await u.ticks(4);
	},
	fields: [
		DIS,
		ACTIVE,
		MODE,
		BOTTOM,
		RANGE,
		{id: 'leg', find: {map: true, draw: /^plain /, many: true}},
		waypointsField('KTIW'),
		AIRCRAFT,
	],
});
