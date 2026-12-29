import {defineScreen, place, setting, showPage} from '../../../../generator/api.ts';
import {DIS, ACTIVE, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'CAL 5, density altitude',
	boot: {position: place('KPDX'), storage: {[setting('calTempMagnitude')]: 25}},
	steps: async u => {
		await showPage(u, 'CAL', 5);
		// The knob passes CAL 4, which puts its own pressure altitude into CAL 5 and CAL 6
		u.props().userSettings.getSetting('calPrs').set(5300);
		await u.ticks(8);
	},
	fields: [
		{id: 'title', find: {re: /DENSITY ALT/, area: 'P', row: 0}},
		{id: 'prs', find: {re: /Prs: +\S+/, area: 'P', row: 1}},
		{id: 'temp', find: {re: /Temp: +\S+/, area: 'P', row: 2}},
		{id: 'den', find: {re: /Den +\S+/, area: 'P', row: 3}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
