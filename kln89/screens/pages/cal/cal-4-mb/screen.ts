import {defineScreen, place, setting, showPage} from '../../../../generator/api.ts';
import {DIS, ACTIVE, MODE, PAGE} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'CAL 4 with the altimeter setting in millibars',
	boot: {position: place('KPDX'), storage: {[setting('cal4Ind')]: 5500, [setting('cal4Baro')]: 30.12, [setting('baroUnit')]: 'mB'}},
	steps: async u => {
		await showPage(u, 'CAL', 4);
		await u.ticks(8);
	},
	fields: [
		{id: 'title', find: {re: /PRESSURE ALT/, area: 'P', row: 0}},
		{id: 'ind', find: {re: /Ind: +\S+/, area: 'P', row: 1}},
		{id: 'baro', find: {re: /Baro: +\S+/, area: 'P', row: 2}},
		{id: 'prs', find: {re: /Prs +\S+/, area: 'P', row: 3}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
