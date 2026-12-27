import {defineScreen, place, showPage} from '../../../../generator/api.ts';
import {loseFix} from '../../../../../vendor/kln89/kln89/test/harness/pages';
import {ACTIVE, CRSR, DIS, MODE, PROMPT} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'SET 1 with the latitude being entered',
	boot: {position: place('KSEA')},
	steps: async u => {
		// The unit searches for the satellites and has no position yet
		loseFix(u.props());
		await showPage(u, 'SET', 1);
		u.panel.crsr();
		u.panel.outer(1);
		// The first step of the inner knob opens the entry
		u.panel.inner(1);
		await u.ticks();
	},
	fields: [
		// The label and the blank cells of the identifier behind it
		{id: 'wpt', find: {area: 'P', row: 0, from: 0, to: 14}},
		// Latitude: the cells that are not entered yet show as underscores
		{id: 'lat', find: {re: /N __\u00B0__\.__'/, area: 'P'}},
		{id: 'lon', find: {re: /W\d+\u00B0[\d.]+'/, area: 'P'}},
		{id: 'confirm', find: {re: /Ok\?/, area: 'P'}},
		DIS,
		ACTIVE,
		PROMPT,
		MODE,
		CRSR,
	],
});
