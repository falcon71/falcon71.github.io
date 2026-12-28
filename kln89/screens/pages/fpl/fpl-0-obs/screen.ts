import {defineScreen, answerMessages, showPage} from '../../../../generator/api.ts';
import {BOOT, flyWithColumn} from '../states.ts';
import {COURSE_ON_UNIT} from '../../../shared/course-on-unit.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'FPL 0 in OBS mode',
	boot: {...BOOT, panelXml: COURSE_ON_UNIT},
	steps: async u => {
		await flyWithColumn(u, 3);
		u.panel.obs();
		await u.ticks(4);
		// The cursor is on the course; 45 degrees to the left of the leg's, so that no row can be taken for the leg
		u.panel.inner(-45);
		await u.ticks(4);
		u.panel.crsr();
		await u.ticks(8);
		await answerMessages(u);
		await showPage(u, 'FPL', 0);
	},
	fields: [
		{id: 'first', find: {re: /1:KPDX/, area: 'P'}},
		{id: 'to', find: {re: /\u25B6 ?2:KOLM/, area: 'P'}},
		{id: 'rest', find: [{re: /3:KSEA/, area: 'P'}, {re: /4:_____/, area: 'P'}]},
		{id: 'column', find: {re: />OBS/, area: 'P'}},
		{id: 'values', find: [{re: /\S+$/, area: 'P', row: 1}]},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
