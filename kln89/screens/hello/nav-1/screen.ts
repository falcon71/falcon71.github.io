import {defineScreen} from '../../../generator/api.ts';
import {BOOT, fly} from '../../shared/kpdx-ksea.ts';

defineScreen(import.meta.url, {
	title: 'Lorem ipsum',
	boot: BOOT,
	steps: fly,
	fields: [
		// The large digits of the distance (U+FF10 to U+FF19) and its unit
		{id: 'dis', find: {re: /[\uFF10-\uFF19.]+nm/, area: 'S'}},
		{id: 'gs', find: {re: /\d+kt/, area: 'S'}},
		{id: 'mode', find: {re: /Leg/, area: 'S'}},
		{id: 'page', find: {re: /NAV 1/, area: 'S'}},
		{id: 'from', find: {re: /KPDX/, area: 'P'}},
		{id: 'arrow', find: {re: /\u25B6/, area: 'P'}},
		{id: 'to', find: {re: /KSEA/, area: 'P'}},
		{id: 'cdi-select', find: {re: /^>/, area: 'P', row: 1}},
		// The glyphs of the scale and its bar (U+E030 to U+E150)
		{id: 'cdi', find: {re: /[\uE030-\uE150]+/, area: 'P', row: 1}},
		{id: 'dtk', find: {re: /DTK +\d+\u00B0/, area: 'P'}},
		// TK without the TK of DTK
		{id: 'tk', find: {re: /(?<!D)TK +\d+\u00B0/, area: 'P'}},
		{id: 'brg-select', find: {re: /^>/, area: 'P', row: 3}},
		{id: 'brg', find: {re: /\d+\u00B0/, area: 'P', row: 3}},
		{id: 'to-from', find: {re: /To/, area: 'P', row: 3}},
		{id: 'ete', find: {re: /\d*:\d\d/, area: 'P'}},
	],
});
