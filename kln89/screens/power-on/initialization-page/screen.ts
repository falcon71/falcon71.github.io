import {defineScreen, place, START_UP_MS, wait} from '../../../generator/api.ts';

defineScreen(import.meta.url, {
	title: 'The Initialization page as it appears',
	boot: {position: place('KSEA')},
	steps: async u => {
		u.panel.power();
		u.panel.power();
		await wait(START_UP_MS);
		// Approves the self test
		u.panel.ent();
		// The search for the reference airport ends a moment after the page appears
		await u.ticks(4);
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
