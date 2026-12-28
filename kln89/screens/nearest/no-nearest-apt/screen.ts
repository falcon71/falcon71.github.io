import {defineScreen, place, pointFrom, wait} from '../../../generator/api.ts';
import {ACTIVE, DIS} from '../../shared/status-column.ts';

// 800 NM west of KSEA, over the Pacific: the extract has no airport within 200 NM
defineScreen(import.meta.url, {
	title: 'Menu of the nearest lists with no airport in the nearest list',
	boot: {position: pointFrom(place('KSEA'), 270, 800)},
	steps: async u => {
		await wait(20000);
		u.panel.nrst();
		await u.ticks(4);
		u.panel.ent();
		await u.ticks(4);
	},
	fields: [
		{id: 'title', find: {re: /NEAREST/, area: 'P', row: 0}},
		{id: 'apt', find: {re: /APT\?/, area: 'P'}},
		{id: 'vor', find: {re: /VOR\?/, area: 'P'}},
		{id: 'ndb', find: {re: /NDB\?/, area: 'P'}},
		{id: 'int', find: {re: /INT\?/, area: 'P'}},
		{id: 'usr', find: {re: /USR\?/, area: 'P'}},
		{id: 'sua', find: {re: /SUA\?/, area: 'P'}},
		{id: 'fss', find: {re: /FSS\?/, area: 'P'}},
		{id: 'ctr', find: {re: /CTR\?/, area: 'P'}},
		DIS,
		ACTIVE,
		// The scratchpad message takes the lower two lines of the status column
		{id: 'message', find: [{area: 'S', row: 2}, {area: 'S', row: 3}]},
	],
});
