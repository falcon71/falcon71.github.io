import {
	ADJUST_COURSE_DELAY, answerMessages, courseDeg, defineScreen, facility, flyAircraft, place, pointFrom, savedFlightplan,
	wait,
} from '../../../generator/api.ts';
import {apt7} from '../../shared/apt-7-8.ts';

// FPL 0 from KYKM to KBFI, the aircraft 7 NM before TAMPO on the leg from GROMO. The transition TAMPO of GROMO4 ends in a
// holding pattern at TAMPO
const AT = pointFrom(place('TAMPO'), courseDeg(place('TAMPO'), place('GROMO')), 7);

defineScreen(import.meta.url, {
	title: 'The message page with If Required Select OBS',
	keepMessages: true,
	boot: {position: AT, storage: savedFlightplan(0, ['KYKM', 'KBFI'].map(facility))},
	steps: async u => {
		flyAircraft({...AT, altitudeFt: 9000, groundspeedKt: 120, trackTrue: courseDeg(AT, place('TAMPO'))});
		await apt7(u, 'KYKM');
		u.panel.crsr();
		await u.ticks(4);
		u.panel.ent();
		await u.ticks(8);
		u.panel.outer(5);
		await u.ticks(4);
		u.panel.ent();
		await u.ticks(8);
		u.panel.ent();
		await wait(ADJUST_COURSE_DELAY + 2000);
		await answerMessages(u);
		// 2 NM a minute: from less than 7 NM to between 4 NM and the start of waypoint alerting
		while ((u.props().memory.nav.distToActive ?? 99) > 3.8) {
			await wait(1000);
		}
		await wait(2000);
		u.panel.msg();
		await u.ticks();
	},
	fields: [
		{id: 'message', find: {re: /\*If Required Select OBS/, area: 'F'}},
	],
});
