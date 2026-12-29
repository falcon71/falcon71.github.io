import {defineScreen} from '../../../generator/api.ts';
import {ACTIVE, CRSR, DIS, MODE} from '../../shared/status-column.ts';
import {tut2NoApproachBoot, vnavToKbfi} from '../../shared/tut2.ts';
import {ALT_2} from '../../vnav/vnav-state.ts';

defineScreen(import.meta.url, {
	title: 'ALT 2 with the descent to KBFI planned',
	boot: tut2NoApproachBoot,
	steps: vnavToKbfi,
	fields: [
		...ALT_2,
		DIS,
		ACTIVE,
		MODE,
		CRSR,
	],
});
