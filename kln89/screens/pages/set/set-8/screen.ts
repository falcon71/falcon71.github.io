import {defineScreen, place, showPage} from '../../../../generator/api.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'SET 8 page',
	boot: {position: place('KSEA')},
	steps: async u => {
		await showPage(u, 'SET', 8);
	},
	fields: [
		{id: 'title', find: {area: 'P', row: 0}},
		{id: 'baro', find: {re: /Baro +: \S+/, area: 'P'}},
		{id: 'altitude', find: {re: /Alt-APT ?: \S+/, area: 'P'}},
		{id: 'distance', find: {re: /Dist-Vel: \S+/, area: 'P'}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
