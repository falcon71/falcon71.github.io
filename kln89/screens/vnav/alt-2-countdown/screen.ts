import {defineScreen} from '../../../generator/api.ts';
import {ACTIVE, CRSR, DIS, MODE} from '../../shared/status-column.ts';
import {ALT_2, boot, fly, planDescent} from '../vnav-state.ts';

// The descent of the screen vnav/alt-2-started turned to -0700 fpm: its descent point lies 18.2 NM short of KSEA
defineScreen(import.meta.url, {
	title: 'ALT 2 counting down to the descent',
	boot: boot(40),
	steps: async u => {
		await fly(u, 40);
		await planDescent(u);
	},
	fields: [...ALT_2, DIS, ACTIVE, MODE, CRSR],
});
