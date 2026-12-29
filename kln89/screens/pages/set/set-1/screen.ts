import {defineScreen, place, showPage} from '../../../../generator/api.ts';
import {loseFix} from '../../../../../vendor/kln89/kln89/test/harness/pages';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'SET 1 page',
	boot: {position: place('KSEA')},
	steps: async u => {
		// The unit searches for the satellites and has no position yet
		loseFix(u.props());
		await showPage(u, 'SET', 1);
	},
	fields: [
		{id: 'wpt', find: {area: 'P', row: 0, from: 0, to: 14}},
		{id: 'lat', find: {re: /[NS] ?\d+\u00B0[\d.]+'/, area: 'P'}},
		{id: 'lon', find: {re: /[EW] ?\d+\u00B0[\d.]+'/, area: 'P'}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
