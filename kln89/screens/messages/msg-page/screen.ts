import {
	ADJUST_COURSE_DELAY, courseDeg, defineScreen, flyAircraft, place, setting, showPage, wait,
} from '../../../generator/api.ts';
import {BOOT} from '../../shared/kpdx-ksea.ts';

const {position} = BOOT;

// The active leg raises Adj Nav Crs to nnn°; the bus stays below the alert voltage, which raises a message that lasts;
// the alarm of CAL 3, set two minutes ahead, raises the newest
defineScreen(import.meta.url, {
	title: 'MSG page with three messages',
	keepMessages: true,
	boot: {
		position,
		start: new Date('2026-06-01T20:00:00Z'),
		storage: {...BOOT.storage, [setting('busAlertEnabled')]: true, [setting('timezone')]: 12},
		simVars: [{name: 'ELECTRICAL MAIN BUS VOLTAGE', unit: 'volts', value: 9}],
	},
	steps: async u => {
		flyAircraft({...position!, altitudeFt: 5500, groundspeedKt: 123, trackTrue: courseDeg(position!, place('KSEA'))});
		await wait(ADJUST_COURSE_DELAY + 8000);
		await showPage(u, 'CAL', 3);
		u.panel.crsr();
		// The cursor comes on at the zone; three steps further on are the hours of `in:`, one more the minutes
		u.panel.outer(4);
		u.panel.inner(1);
		u.panel.inner(1);
		u.panel.crsr();
		await showPage(u, 'NAV', 1);
		await wait(130000);
		u.panel.msg();
		await u.ticks();
	},
	fields: [
		{id: 'timer', find: {re: /\*Timer Expired/, area: 'F'}},
		{id: 'bus', find: [{re: /\*Low Bus Voltage/, area: 'F'}, {re: /Check Charging System/, area: 'F'}]},
		{id: 'course', find: {re: /\*Adj Nav Crs to \d+\u00B0/, area: 'F'}},
	],
});
