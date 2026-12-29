import {defineScreen} from '../../../generator/api.ts';
import {ACTIVE, DIS} from '../../shared/status-column.ts';
import {BOOT, cursorOnHeader} from '../states.ts';

defineScreen(import.meta.url, {
	title: 'Invald Del on a waypoint of the approach',
	boot: BOOT,
	steps: async u => {
		await cursorOnHeader(u);
		// Over CARRO to BOSTO
		u.panel.outer(2);
		await u.ticks(4);
		u.panel.clr();
		await u.ticks();
	},
	fields: [
		{id: 'header', find: {re: /\u2502 ?RNAV +17 +KOLM/, area: 'P'}},
		{id: 'iaf', find: {re: /\u2514 ?2 CARROi/, area: 'P'}},
		{id: 'bosto', find: {re: /3 BOSTO/, area: 'P'}},
		{id: 'last', find: {re: /8:KOLM/, area: 'P'}},
		{id: 'values', find: [{re: /\d+$/, area: 'P', row: 1}, {re: /\d+$/, area: 'P', row: 2}, {re: /\d+$/, area: 'P', row: 3}]},
		DIS,
		ACTIVE,
		{id: 'message', find: [{re: /Invald/, area: 'S', row: 2}, {re: /Del/, area: 'S', row: 3}]},
	],
});
