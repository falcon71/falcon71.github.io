import {courseDeg, defineScreen, pointFrom, wait} from '../../../generator/api.ts';
import {directToKtiw, KFHR, KTIW, tut1Boot} from '../../shared/tut1.ts';
import {DIS, GS, MODE, PAGE} from '../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'NAV 1 one mile past Tacoma Narrows',
	boot: tut1Boot,
	steps: async u => {
		const aircraft = await directToKtiw(u);
		// On the extension of the direct line, still flying the same track at 90 kt; 1 NM past KTIW after 10 seconds
		const track = (courseDeg(KTIW, KFHR) + 180) % 360;
		Object.assign(aircraft, pointFrom(KTIW, track, 0.75), {altitudeFt: 1500, groundspeedKt: 90, trackTrue: track});
		await wait(10_000);
	},
	fields: [
		{id: 'from', find: {re: /\S(?=\u25B6)/, area: 'P', row: 0}},
		{id: 'arrow', find: {re: /\u25B6/, area: 'P', row: 0}},
		{id: 'to', find: {re: /KTIW/, area: 'P', row: 0}},
		{id: 'cdi', find: {area: 'P', row: 1}},
		{id: 'dtk', find: {re: /DTK \d+\u00B0/, area: 'P'}},
		{id: 'tk', find: {re: /(?<= )TK \S+\u00B0/, area: 'P'}},
		{id: 'brg', find: {re: />\d+\u00B0To/, area: 'P'}},
		{id: 'ete', find: {re: /\S*:\S\S/, area: 'P', row: 3}},
		DIS,
		GS,
		MODE,
		PAGE,
	],
});
