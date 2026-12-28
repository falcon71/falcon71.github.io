import {airport, defineScreen, place, showPage} from '../../../../generator/api.ts';
import {showAirport} from '../../../shared/apt-pages.ts';
import {DIS, ACTIVE, MODE, PAGE} from '../../../shared/status-column.ts';

// No US airport of the extract lacks frequencies, so this screen alone has an invented one
const {lat, lon} = place('KSEA');

defineScreen(import.meta.url, {
	title: 'APT 5 page of an airport without frequencies',
	boot: {position: {lat, lon}},
	extraFacilities: () => [airport('HOME', lat + 0.1, lon, {name: 'HOME', frequencies: []})],
	steps: async u => {
		await showAirport(u, 'HOME');
		await showPage(u, 'APT', 5);
		await u.ticks(8);
	},
	fields: [
		{id: 'ident', find: {re: /HOME/, area: 'P', row: 0}},
		{id: 'none', find: [{re: /COMM Freq/, area: 'P'}, {re: /Data Not/, area: 'P'}, {re: /Available/, area: 'P'}]},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
