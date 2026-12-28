import {defineScreen, place, wait} from '../../../generator/api.ts';
import {typeIdent} from '../../../../vendor/kln89/kln89/test/harness/identEntry';
import {COURSE_ON_UNIT} from '../../shared/course-on-unit.ts';

// At KPDX, a direct-to KGEG with nothing active before
defineScreen(import.meta.url, {
	title: 'The message page with GPS Course is',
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
		u.panel.msg();
		await u.ticks();
	},
	fields: [
		{id: 'message', find: {re: /\*GPS Course is \d+\u00B0/, area: 'F'}},
	],
});
