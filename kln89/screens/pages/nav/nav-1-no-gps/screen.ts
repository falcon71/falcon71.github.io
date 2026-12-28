import {answerMessages, defineScreen, wait} from '../../../../generator/api.ts';
import {loseFix} from '../../../../../vendor/kln89/kln89/test/harness/pages';
import {BOOT, fly} from '../../../shared/kpdx-ksea.ts';
import {DIS, GS, MODE, PAGE, PROMPT} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'NAV 1 after the unit has lost its position',
	boot: BOOT,
	steps: async u => {
		await fly(u);
		// The receiver loses the position, as it does when it is reset
		loseFix(u.props());
		await wait(2000);
		await answerMessages(u);
	},
	fields: [
		{id: 'from', find: {re: /KPDX/, area: 'P', row: 0}},
		{id: 'arrow', find: {re: /\u25B6/, area: 'P', row: 0}},
		{id: 'to', find: {re: /KSEA/, area: 'P', row: 0}},
		{id: 'cdi', find: {area: 'P', row: 1}},
		{id: 'dtk', find: {re: /DTK ---\u00B0/, area: 'P'}},
		{id: 'tk', find: {re: /(?<= )TK ---\u00B0/, area: 'P'}},
		{id: 'brg', find: {re: />---\u00B0To/, area: 'P'}},
		{id: 'ete', find: {re: /--:--/, area: 'P', row: 3}},
		DIS,
		GS,
		PROMPT,
		MODE,
		PAGE,
	],
});
