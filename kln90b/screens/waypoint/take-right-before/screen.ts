import {defineScreen} from '../../../generator/api.ts';
import {SEARCHING_BOOT, startSearching} from '../../shared/no-fix.ts';
import {positionRows} from '../../shared/positions.ts';

defineScreen(import.meta.url, {
	title: 'An airport on the right page and the cursor on the waypoint field of SET 1',
	show: 'both',
	// The unit searches for the satellites and has no position yet: SET 1 shows CONFIRM? only then, or after a change
	boot: SEARCHING_BOOT,
	steps: async u => {
		await startSearching(u);
		await u.panel.selectPage('R', 'APT 1');
		await u.panel.cursor('R');
		await u.panel.enterIdent('R', 'KBFI');
		await u.panel.cursor('R');
		await u.panel.selectPage('L', 'SET 1');
		await u.panel.cursor('L');
	},
	fields: [
		{id: 'title', find: {re: /INIT POSN/, area: 'L'}},
		{id: 'lpos', find: [{area: 'L', row: 2}, {area: 'L', row: 3}]},
		{id: 'speed', find: {area: 'L', row: 4}},
		{id: 'confirm', find: {re: /CONFIRM\?/, area: 'L'}},
		{id: 'class', find: {re: /CL B/, area: 'R'}},
		{id: 'mode', find: {re: /enr-leg/, area: 'S'}},
		{id: 'wpt', find: {re: /WPT: +/, area: 'L'}},
		{id: 'ident', find: {re: /KBFI/, area: 'R', row: 0}},
		{id: 'name', find: [{area: 'R', row: 1}, {area: 'R', row: 2}]},
		{id: 'pos', find: positionRows('R')},
		{id: 'crsr', find: {re: /CRSR/, area: 'S'}},
		{id: 'page', find: {re: /APT 1/, area: 'S'}},
	],
});
