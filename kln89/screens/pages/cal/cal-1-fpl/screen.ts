import {defineScreen, facility, place, savedFlightplan, showPage} from '../../../../generator/api.ts';
import {DIS, ACTIVE, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'CAL 1, along the active flight plan',
	boot: {position: place('KPDX'), storage: savedFlightplan(0, [facility('KPDX'), facility('KSEA')])},
	steps: async u => {
		u.props().userSettings.getSetting('calTripGs').set(120);
		await showPage(u, 'CAL', 1);
		u.panel.crsr();
		// The cursor comes on at Wpt, which CLR changes to Fpl
		u.panel.clr();
		u.panel.crsr();
		await u.ticks(8);
	},
	fields: [
		{id: 'trip-mode', find: {re: />Fpl/, area: 'P', row: 0}},
		{id: 'plan', find: {re: /: +0/, area: 'P', row: 0}},
		{id: 'first', find: {re: /KPDX/, area: 'P', row: 0}},
		{id: 'to', find: {re: /To +KSEA/, area: 'P', row: 1}},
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
