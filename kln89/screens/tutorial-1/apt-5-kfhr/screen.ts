import {defineScreen} from '../../../generator/api.ts';
import {enterKfhr, tut1Boot} from '../../shared/tut1.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'APT 5 of Friday Harbor',
	boot: tut1Boot,
	steps: async u => {
		await enterKfhr(u);
		u.panel.crsr();
		// Four steps from APT 1, past APT 2 to APT 4
		u.panel.inner(4);
		await u.ticks(8);
	},
	fields: [
		{id: 'ident', find: {re: /KFHR/, area: 'P', row: 0}},
		{id: 'approach', find: {re: /APR .*\d/, area: 'P'}},
		{id: 'ctaf', find: {re: /CTAF .*\d/, area: 'P'}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
