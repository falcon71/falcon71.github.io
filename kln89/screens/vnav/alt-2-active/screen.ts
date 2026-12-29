import {defineScreen} from '../../../generator/api.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../shared/status-column.ts';
import {ALT_2, boot, fly, planDescent, short} from '../vnav-state.ts';

// The descent of the screen vnav/alt-2-countdown, 12 NM short of KSEA: the aircraft is at 5,500 ft, a little above the path
defineScreen(import.meta.url, {
	title: 'ALT 2 with VNAV active',
	boot: boot(40),
	steps: async u => {
		const aircraft = await fly(u, 40);
		await planDescent(u);
		u.panel.crsr();
		Object.assign(aircraft, short(12.05), {altitudeFt: 5500});
		await u.ticks(8);
	},
	fields: [...ALT_2, DIS, ACTIVE, MODE, PAGE],
});
