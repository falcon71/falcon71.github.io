import {answerMessages, defineScreen, place, wait} from '../../../generator/api.ts';
import {typeIdent} from '../../../../vendor/kln89/kln89/test/harness/identEntry';
import {COURSE_ON_UNIT} from '../../shared/course-on-unit.ts';

// At KPDX, flying direct to KGEG, 242 NM away, in OBS mode
defineScreen(import.meta.url, {
	title: 'The message page with OBS Waypoint > 200nm',
	keepMessages: true,
	boot: {position: place('KPDX'), panelXml: COURSE_ON_UNIT},
	steps: async u => {
		u.panel.directTo();
		await u.ticks();
		await typeIdent(u, 'KGEG', 2, 11);
		u.panel.ent();
		await u.ticks(4);
		u.panel.ent();
		await wait(2000);
		await answerMessages(u);
		u.panel.obs();
		await wait(2000);
		u.panel.msg();
		await u.ticks();
	},
	fields: [
		{id: 'message', find: {re: /\*OBS Waypoint > 200nm/, area: 'F'}},
	],
});
