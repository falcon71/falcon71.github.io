import {vi} from 'vitest';
import {defineScreen, place, showPage} from '../../../../generator/api.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';

// The source tree holds a template where the build inserts the version of package.json (rollup.config.mjs of the
// submodule), and the unit would show the template. This does what the build does. The working directory of a run is
// the unit's workspace in the submodule (generator/README.md).
vi.mock('../../../../../vendor/kln89/kln89/src/Version', async () => {
	const fs = await import('node:fs');
	return {VERSION: JSON.parse(fs.readFileSync('package.json', 'utf8')).version};
});

defineScreen(import.meta.url, {
	title: 'OTH 6, software status',
	boot: {position: place('KSEA')},
	steps: async u => {
		await showPage(u, 'OTH', 6);
		await u.ticks(4);
	},
	fields: [
		{id: 'title', find: {re: /SW REVISION/, area: 'P'}},
		{id: 'host', find: {re: /Host \S+/, area: 'P'}},
		{id: 'rcvr', find: {re: /Rcvr \S+/, area: 'P'}},
		{id: 'db', find: {re: /DB +\S+/, area: 'P'}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
