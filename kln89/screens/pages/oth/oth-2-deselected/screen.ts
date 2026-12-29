import {defineScreen, place, showPage} from '../../../../generator/api.ts';
import {ACTIVE, DIS, MODE, CRSR} from '../../../shared/status-column.ts';

defineScreen(import.meta.url, {
	title: 'OTH 2, a deselected satellite under the cursor',
	boot: {position: place('KSEA')},
	steps: async u => {
		await showPage(u, 'OTH', 2);
		u.panel.crsr();
		u.panel.inner(1);
		await u.ticks(8);
	},
	fields: [
		{id: 'sv', find: [{area: 'P', row: 0, from: 0, to: 2}, ...[1, 2, 3].map(row => ({area: 'P' as const, row, from: 0, to: 3}))]},
		{id: 'health', find: [0, 1, 2, 3].map(row => ({area: 'P' as const, row, from: 3, to: 6}))},
		{id: 'signal', find: [0, 1, 2, 3].map(row => ({area: 'P' as const, row, from: 7, to: 9}))},
		{id: 'elevation', find: [0, 1, 2, 3].map(row => ({area: 'P' as const, row, from: 10, to: 12}))},
		{id: 'azimuth', find: [0, 1, 2, 3].map(row => ({area: 'P' as const, row, from: 13, to: 16}))},
		DIS,
		ACTIVE,
		MODE,
		CRSR,
	],
});
