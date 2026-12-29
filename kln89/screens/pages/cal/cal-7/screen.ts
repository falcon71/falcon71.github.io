import {defineScreen, setting, showPage} from '../../../../generator/api.ts';
import {BOOT, fly} from '../../../shared/kpdx-ksea.ts';
import {DIS, ACTIVE, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'CAL 7, the wind in flight',
	boot: {...BOOT, storage: {...BOOT.storage, [setting('cal7Heading')]: 345}},
	steps: async u => {
		await fly(u);
		await showPage(u, 'CAL', 7);
		// The knob passes CAL 6, which puts its own true airspeed into CAL 7
		u.props().userSettings.getSetting('cal7Tas').set(135);
		await u.ticks(8);
	},
	fields: [
		{id: 'tas', find: {re: /TAS: +\S+/, area: 'P', row: 0}},
		{id: 'hdg', find: {re: /Hdg: +\S+/, area: 'P', row: 1}},
		{id: 'component', find: {re: /(Head|Tail)wind +\S+/, area: 'P', row: 2}},
		{id: 'direction', find: {re: /^\d{3}\u00B0True/, area: 'P', row: 3}},
		{id: 'speed', find: {re: /\d{3}kt(?= *$)/, area: 'P', row: 3}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
