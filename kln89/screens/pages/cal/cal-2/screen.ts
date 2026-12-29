import {defineScreen, facility, place, showPage} from '../../../../generator/api.ts';
import {DIS, ACTIVE, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'CAL 2, the fuel of the trip',
	boot: {position: place('KPDX')},
	steps: async u => {
		u.props().trip.setWaypoint('from', facility('KPDX'));
		u.props().trip.setWaypoint('to', facility('KSEA'));
		u.props().userSettings.getSetting('calTripGs').set(120);
		u.props().userSettings.getSetting('calFuelFlow').set(10);
		u.props().userSettings.getSetting('calReserve').set(8);
		await showPage(u, 'CAL', 2);
		await u.ticks(8);
	},
	fields: [
		{id: 'trip-mode', find: {re: />Wpt/, area: 'P', row: 0}},
		{id: 'from', find: {re: /Fr>KPDX/, area: 'P', row: 0}},
		{id: 'gs', find: {re: /\d{3}kt/, area: 'P', row: 1}},
		{id: 'to', find: {re: /To>KSEA/, area: 'P', row: 1}},
		{id: 'ff', find: {re: /FF:\d{3}/, area: 'P', row: 2}},
		{id: 'res', find: {re: /Res:\d{3}/, area: 'P', row: 2}},
		{id: 'fuel', find: {re: /Fuel Req +\d+/, area: 'P', row: 3}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
