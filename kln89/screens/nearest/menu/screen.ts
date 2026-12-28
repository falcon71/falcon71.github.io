import {defineScreen, place, wait} from '../../../generator/api.ts';
import {ACTIVE, CRSR, DIS, MODE, PROMPT} from '../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'Menu of the nearest lists',
	boot: {position: place('KSEA')},
	steps: async u => {
		await wait(20000);
		u.panel.nrst();
		await u.ticks(8);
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
		PROMPT,
		MODE,
		CRSR,
	],
});
