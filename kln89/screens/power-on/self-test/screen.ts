import {defineScreen, flyAircraft, place, START_UP_MS, wait} from '../../../generator/api.ts';

const KSEA = place('KSEA');

defineScreen(import.meta.url, {
	title: 'The Self Test page as it first appears after power-on',
	boot: {position: KSEA},
	steps: async u => {
		// The aircraft stands on the ground at KSEA, at the elevation of the airport
		flyAircraft({lat: KSEA.lat, lon: KSEA.lon, altitudeFt: 433, groundspeedKt: 0, trackTrue: 0});
		// The unit has been started with its engine running, which skips the start-up pages, so the knob switches it off
		// and on again, and the Self Test page follows the Power-On page
		u.panel.power();
		u.panel.power();
		await wait(START_UP_MS);
	},
	fields: [
		{id: 'dis', find: {re: /[\d.]+ (nm|km)/, area: 'F', row: 0}},
		// The glyphs of the scale, the TO/FROM triangle and the bar (U+E030 to U+E1FF)
		{id: 'cdi', find: {re: /[\uE030-\uE1FF]+/, area: 'F', row: 0}},
		{id: 'baro', find: {re: /Baro:\S+/, area: 'F'}},
		{id: 'alt', find: {re: /Alt +\S+ft/, area: 'F'}},
		{id: 'rmi', find: {re: /RMI +\d+\u00B0/, area: 'F'}},
		{id: 'obs', find: {re: /OBS +\S+/, area: 'F'}},
		{id: 'annun', find: {re: /ANNUN +ON/, area: 'F'}},
		{id: 'result', find: {re: /Pass/, area: 'F'}},
		{id: 'approve', find: {re: /Ok\?/, area: 'F'}},
	],
});
