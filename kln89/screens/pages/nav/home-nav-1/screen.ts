import {defineScreen} from '../../../../generator/api.ts';
import {BOOT, fly} from '../../../shared/kpdx-ksea.ts';

// The screen in the drawing of the unit on the home page, which shows it without its fields, so it has none. A page of the
// manual that shows it gives it its fields and their explanations.
defineScreen(import.meta.url, {
	title: 'NAV 1, flying from KPDX to KSEA',
	boot: BOOT,
	steps: fly,
	fields: [],
});
