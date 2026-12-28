import {defineScreen, answerMessages, showPage, wait} from '../../../../generator/api.ts';
import {BOOT, flyAndShow} from '../states.ts';
import {loseFix} from '../../../../../vendor/kln89/kln89/test/harness/pages';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'FPL 0 while the unit is not NAV ready',
	boot: BOOT,
	steps: async u => {
		await flyAndShow(u, 0);
		loseFix(u.props());
		await wait(2000);
		await answerMessages(u);
		await showPage(u, 'FPL', 0);
	},
	fields: [
		{id: 'plan', find: [{re: /1:KPDX/, area: 'P'}, {re: /2:KOLM/, area: 'P'}, {re: /3:KSEA/, area: 'P'}, {re: /4:_____/, area: 'P'}]},
		{id: 'column', find: {re: />Dis/, area: 'P'}},
		{id: 'values', find: [{re: /\S+$/, area: 'P', row: 1}, {re: /\S+$/, area: 'P', row: 2}]},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
