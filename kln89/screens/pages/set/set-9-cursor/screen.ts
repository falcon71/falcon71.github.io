import {defineScreen, place, setting, showPage} from '../../../../generator/api.ts';
import {ACTIVE, CRSR, DIS, MODE} from '../../../shared/status-column.ts';

// An installation with altitude alerting, the alert switched on, with the warn altitude and the volume the unit starts with
const ALERTING = '<PlaneHTMLConfig><Instrument><Name>KLN89</Name><Output><AltitudeAlertEnabled>true</AltitudeAlertEnabled>'
	+ '</Output></Instrument></PlaneHTMLConfig>';

defineScreen(import.meta.url, {
	title: 'SET 9 page with the altitude alert on',
	boot: {position: place('KSEA'), panelXml: ALERTING, storage: {[setting('altAlertEnabled')]: true}},
	steps: async u => {
		await showPage(u, 'SET', 9);
		u.panel.crsr();
		await u.ticks();
	},
	fields: [
		{id: 'title', find: {re: /Altitude/, area: 'P', row: 0}},
		{id: 'alert', find: {re: /Alert: +ON/, area: 'P'}},
		{id: 'warn', find: {re: /Warn: +\S+/, area: 'P'}},
		{id: 'volume', find: {re: /Volume: +\d+/, area: 'P'}},
		DIS,
		ACTIVE,
		MODE,
		CRSR,
	],
});
