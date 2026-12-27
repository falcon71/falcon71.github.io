import {defineScreen, place, START_UP_MS, wait} from '../../../generator/api.ts';
import {typeIdent} from '../../../../vendor/kln89/kln89/test/harness/identEntry';
import {loseFix} from '../../../../vendor/kln89/kln89/test/harness/pages';

defineScreen(import.meta.url, {
	title: 'The Initialization page after KPDX was entered at WPT:',
	boot: {position: place('KPDX')},
	steps: async u => {
		u.panel.power();
		u.panel.power();
		await wait(START_UP_MS);
		u.panel.ent();
		// The unit searches for the satellites and has no position yet
		loseFix(u.props());
		await u.ticks(4);
		// From Ok? back to WPT:
		u.panel.outer(-3);
		await typeIdent(u, 'KPDX', 1, 6);
		u.panel.ent();
		await u.ticks(8);
	},
	fields: [
		{id: 'date', find: {re: /\d\d [A-Z]{3} \d\d/, area: 'F', row: 0}},
		{id: 'time', find: {re: /(?<= )\d{4}(?= [A-Z]{3})/, area: 'F', row: 0}},
		{id: 'zone', find: {re: /[A-Z]{3}(?= *$)/, area: 'F', row: 0}},
		// The label and the five cells of the identifier
		{id: 'wpt', find: {area: 'F', row: 1, from: 1, to: 11}},
		{id: 'ref', find: {re: /Ref \S+/, area: 'F', row: 1}},
		{id: 'lat', find: {re: /N \d+°[\d.]+'/, area: 'F', row: 2}},
		{id: 'radial', find: {re: /\S+°Fr/, area: 'F', row: 2}},
		{id: 'lon', find: {re: /W\d+°[\d.]+'/, area: 'F', row: 3}},
		{id: 'ok', find: {re: /Ok\?/, area: 'F', row: 3}},
		{id: 'distance', find: {re: /\d+nm/, area: 'F', row: 3}},
	],
});
