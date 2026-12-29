import {defineScreen, facility, showPage} from '../../../../generator/api.ts';
import {BOOT, fly} from '../../../shared/kpdx-ksea.ts';
import {DIS, ACTIVE, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'CAL 1, from the present position to KSEA',
	boot: BOOT,
	steps: async u => {
		u.props().trip.setWaypoint('to', facility('KSEA'));
		u.props().trip.togglePresentPosition('from');
		u.props().userSettings.getSetting('calTripGs').set(120);
		await fly(u);
		await showPage(u, 'CAL', 1);
		await u.ticks(8);
	},
	fields: [
		{id: 'trip-mode', find: {re: />Wpt/, area: 'P', row: 0}},
		{id: 'from', find: {re: /Fr>P\.Pos/, area: 'P', row: 0}},
		{id: 'bearing', find: {re: /\d{3}\u00B0/, area: 'P', row: 1}},
		{id: 'to', find: {re: /To>KSEA/, area: 'P', row: 1}},
		{id: 'distance', find: {re: /\d+nm/, area: 'P', row: 2}},
		{id: 'esa', find: {re: /ESA *\d+'/, area: 'P', row: 2}},
		{id: 'gs', find: {re: /\d{3}kt/, area: 'P', row: 3}},
		{id: 'ete', find: {re: /ETE +\d:\d\d/, area: 'P', row: 3}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
