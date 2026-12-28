import {defineScreen} from '../../../generator/api.ts';
import {HOME} from '../../shared/user-waypoints.ts';
import {ACTIVE, CRSR, DIS, MODE, PROMPT} from '../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'The choices to create a user waypoint over the Direct To page',
	boot: {position: HOME},
	steps: async u => {
		u.panel.directTo();
		await u.ticks(4);
		u.panel.keyboard();
		u.panel.type('HOME');
		await u.ticks(4);
		u.panel.keyboard();
		u.panel.ent();
		await u.ticks(4);
	},
	fields: [
		{id: 'ident', find: {re: /(HOME|0(?=\s+USR))/, area: 'P'}},
		{id: 'usrat', find: {re: /USR at:/, area: 'P'}},
		{id: 'latlon', find: {re: /User Pos L\/L\?/, area: 'P'}},
		{id: 'raddis', find: {re: /User Pos R\/D\?/, area: 'P'}},
		{id: 'present', find: {re: /Present Pos\?/, area: 'P'}},
		DIS,
		ACTIVE,
		PROMPT,
		MODE,
		CRSR,
	],
});
