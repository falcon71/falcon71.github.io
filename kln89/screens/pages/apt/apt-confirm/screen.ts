import {defineScreen, place, pointFrom} from '../../../../generator/api.ts';
import {typeIdent} from '../../../../../vendor/kln89/kln89/test/harness/identEntry';
import {ACTIVE, DIS, MODE, PAGE, PROMPT} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'The waypoint page of an airport shown for approval',
	// 20 NM south of KSEA
	boot: {position: pointFrom(place('KSEA'), 180, 20)},
	steps: async u => {
		// KSEA entered on the Direct To page; the first ENT shows the airport for approval, which a second ENT would give
		u.panel.directTo();
		await u.ticks();
		await typeIdent(u, 'KSEA', 2, 11);
		u.panel.ent();
		await u.ticks(4);
	},
	fields: [
		{id: 'ident', find: {re: /KSEA/, area: 'P', row: 0}},
		{id: 'elevation', find: {re: /\d+ft/, area: 'P', row: 0}},
		{id: 'name', find: {area: 'P', row: 1}},
		{id: 'city', find: {area: 'P', row: 2}},
		{id: 'region', find: {area: 'P', row: 3}},
		DIS,
		ACTIVE,
		PROMPT,
		MODE,
		PAGE,
	],
});
