import {defineScreen, wait} from '../../../generator/api.ts';
import {coldStart, tut1Boot} from '../../shared/tut1.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'NAV 2 at Friday Harbor after the power-on pages',
	boot: tut1Boot,
	steps: async u => {
		// The whole power-on sequence, as a pilot in a cold and dark aircraft meets it
		await coldStart(u);
		// ENT on the Self Test page, the Initialization page and the Database page
		for (let page = 0; page < 3; page++) {
			u.panel.ent();
			await u.ticks(4);
		}
		// From NAV 1 to NAV 2; the search for the nearby VOR answers a few seconds after the page opens
		u.panel.inner(1);
		await wait(8000);
	},
	fields: [
		{id: 'title', find: {re: />PRESENT POSN/, area: 'P', row: 0}},
		{id: 'ref', find: {re: /Ref: +\S+/, area: 'P', row: 2}},
		{id: 'radial', find: {re: /\d{3}\u00B0Fr/, area: 'P', row: 3}},
		{id: 'distance', find: {re: /[\d.]+nm/, area: 'P', row: 3}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
