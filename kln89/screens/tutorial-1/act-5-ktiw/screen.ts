import {defineScreen} from '../../../generator/api.ts';
import {directToKtiw, flyAlong, tut1Boot} from '../../shared/tut1.ts';
import {DIS, GS, MODE, PAGE} from '../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'ACT 5 of Tacoma Narrows, 10 NM out',
	boot: tut1Boot,
	steps: async u => {
		const aircraft = await directToKtiw(u);
		await flyAlong(aircraft, 67);
		// One step counterclockwise from NAV 1 to ACT 1, then past ACT 2 to ACT 4, to ACT 5
		u.panel.outer(-1);
		await u.ticks(2);
		u.panel.inner(4);
		await u.ticks(4);
	},
	fields: [
		{id: 'arrow', find: {re: /\u25B6/, area: 'P', row: 0}},
		{id: 'number', find: {area: 'P', row: 0, from: 1, to: 4}},
		{id: 'ident', find: {re: /KTIW/, area: 'P', row: 0}},
		{id: 'type', find: {re: /(?<= )A(?= )/, area: 'P', row: 0}},
		{id: 'approach', find: {re: /APR .*\d/, area: 'P'}},
		{id: 'atis', find: {re: /ATIS .*\d/, area: 'P'}},
		{id: 'ctaf', find: {re: /CTAF .*\d/, area: 'P'}},
		DIS,
		GS,
		MODE,
		PAGE,
	],
});
