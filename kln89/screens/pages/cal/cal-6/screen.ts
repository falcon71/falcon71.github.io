import {defineScreen, place, setting, showPage} from '../../../../generator/api.ts';
import {DIS, ACTIVE, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'CAL 6, true airspeed',
	boot: {position: place('KPDX'), storage: {[setting('calCas')]: 121, [setting('calTempMagnitude')]: 25}},
	steps: async u => {
		await showPage(u, 'CAL', 6);
		// The knob passes CAL 4, which puts its own pressure altitude into CAL 5 and CAL 6
		u.props().userSettings.getSetting('calPrs').set(5300);
		await u.ticks(8);
	},
	fields: [
		{id: 'cas', find: {re: /CAS: +\S+/, area: 'P', row: 0}},
		{id: 'prs', find: {re: /Prs: +\S+/, area: 'P', row: 1}},
		{id: 'temp', find: {re: /Temp: +\S+/, area: 'P', row: 2}},
		{id: 'tas', find: {re: /TAS +\S+/, area: 'P', row: 3}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
