import {ADJUST_COURSE_DELAY, answerMessages, defineScreen, showPage, wait} from '../../../generator/api.ts';
import {ACTIVE, DIS} from '../../shared/status-column.ts';
import {EN_ROUTE_BOOT, onVector} from '../states.ts';

defineScreen(import.meta.url, {
	title: 'No Intcpt after MOVE?',
	boot: EN_ROUTE_BOOT,
	steps: async u => {
		const aircraft = await onVector(u);
		// A turn to the west, away from the arc, which lies to the north and the east
		aircraft.trackTrue = 270;
		await wait(ADJUST_COURSE_DELAY + 2000);
		await answerMessages(u);
		await showPage(u, 'FPL', 0);
		await u.ticks(4);
		u.panel.crsr();
		await u.ticks(4);
		// From the header in the top row, where the cursor comes on, down to the DME arc waypoint
		u.panel.outer(1);
		await u.ticks(4);
		u.panel.clr();
		await u.ticks(4);
		u.panel.ent();
		await u.ticks();
	},
	fields: [
		{id: 'header', find: {re: /\u2502 ?VOR\/D +27 +KYKM/, area: 'P'}},
		{id: 'arc-waypoint', find: {re: /\u2514 ?2 D187Mi/, area: 'P'}},
		{id: 'end-fix', find: {re: /3 FAYCE/, area: 'P'}},
		{id: 'last', find: {re: /8:KYKM/, area: 'P'}},
		{id: 'values', find: [{re: /\d+$/, area: 'P', row: 1}, {re: /\d+$/, area: 'P', row: 2}, {re: /\d+$/, area: 'P', row: 3}]},
		DIS,
		ACTIVE,
		{id: 'message', find: [{re: /No/, area: 'S', row: 2}, {re: /Intcpt/, area: 'S', row: 3}]},
	],
});
