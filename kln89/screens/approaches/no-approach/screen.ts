import {defineScreen} from '../../../generator/api.ts';
import {DIS, GS} from '../../shared/status-column.ts';
import {BOOT, flyStart} from '../states.ts';

// FPL 0 from KSEA to KOLM without an approach; the GPS APR switch pressed
defineScreen(import.meta.url, {
	title: 'No Apr In Fpl in the status column',
	boot: BOOT,
	steps: async u => {
		await flyStart(u);
		u.panel.apprArm();
		await u.ticks();
	},
	fields: [
		{id: 'from', find: {re: /[A-Z0-9]+(?= +\u25B6)/, area: 'P', row: 0}},
		{id: 'arrow', find: {re: /\u25B6/, area: 'P', row: 0}},
		{id: 'to', find: {re: /KOLM/, area: 'P', row: 0}},
		{id: 'cdi', find: {re: />\s+[\uE030-\uE1FF]+/, area: 'P', row: 1}},
		{id: 'dtk', find: {re: /DTK +\d+\u00B0/, area: 'P'}},
		{id: 'tk', find: {re: /(?<= )TK +\d+\u00B0/, area: 'P'}},
		{id: 'brg', find: {re: />\s*\d+\u00B0To/, area: 'P'}},
		{id: 'ete', find: {re: /\d*:\d\d/, area: 'P', row: 3}},
		DIS,
		GS,
		{id: 'message', find: [{re: /No Apr/, area: 'S', row: 2}, {re: /In Fpl/, area: 'S', row: 3}]},
	],
});
