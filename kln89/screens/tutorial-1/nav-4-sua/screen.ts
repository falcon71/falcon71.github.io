import {defineScreen} from '../../../generator/api.ts';
import {directToKtiw, flyAlong, turnMapToTrackUp, tut1Boot} from '../../shared/tut1.ts';
import {ACTIVE, DIS, MODE} from '../../shared/status-column.ts';
import {AIRCRAFT, BOTTOM, RANGE, showNav4, waypointsField} from '../../shared/nav4.ts';

defineScreen(import.meta.url, {
	title: 'NAV 4 with the SUA selection on, 40 NM from Friday Harbor',
	boot: tut1Boot,
	steps: async u => {
		const aircraft = await directToKtiw(u);
		await flyAlong(aircraft, 40, 40);
		await showNav4(u);
		await turnMapToTrackUp(u);
		// The cursor is off after CRSR; the pop-up menu opens again on SUA:
		u.panel.crsr();
		await u.ticks();
		u.panel.crsr();
		await u.ticks();
		u.panel.outer(-1);
		await u.ticks();
		u.panel.ent();
		await u.ticks();
		u.panel.inner(1);
		await u.ticks();
		u.panel.crsr();
		await u.ticks(8);
	},
	fields: [
		DIS,
		ACTIVE,
		MODE,
		BOTTOM,
		RANGE,
		{id: 'sua', find: {map: true, draw: /^sua /, many: true}},
		{id: 'leg', find: {map: true, draw: /^plain /, many: true}},
		waypointsField('KTIW'),
		AIRCRAFT,
	],
});
