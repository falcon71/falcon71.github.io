import {answerMessages, defineScreen, showPage, wait} from '../../../../generator/api.ts';
import {loseFix} from '../../../../../vendor/kln89/kln89/test/harness/pages';
import {BOOT, fly} from '../../../shared/kpdx-ksea.ts';
import {ACTIVE, DIS, MODE, PAGE, PROMPT} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'NAV 2 after the unit has lost its position',
	boot: BOOT,
	steps: async u => {
		await fly(u);
		await showPage(u, 'NAV', 2);
		// The receiver loses the position, as it does when it is reset
		loseFix(u.props());
		await wait(2000);
		await answerMessages(u);
	},
	fields: [
		{id: 'title', find: {re: />PRESENT POSN/, area: 'P'}},
		{id: 'ref', find: {re: /Ref:/, area: 'P'}},
		{id: 'radial', find: {re: /---\u00B0Fr/, area: 'P'}},
		{id: 'dist', find: {re: /----nm/, area: 'P'}},
		DIS,
		ACTIVE,
		PROMPT,
		MODE,
		PAGE,
	],
});
