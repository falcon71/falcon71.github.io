import {defineScreen} from '../../../generator/api.ts';
import {ACTIVE, CRSR, DIS, MODE} from '../../shared/status-column.ts';
import {ALT_2, boot, enterDescent, fly, startVnav} from '../vnav-state.ts';

// The cursor has moved from the groundspeed onto the vertical speed, about 40 NM short of KSEA
defineScreen(import.meta.url, {
	title: 'ALT 2 as the cursor arrives on the vertical speed',
	boot: boot(40),
	steps: async u => {
		await fly(u, 40);
		await enterDescent(u);
		await startVnav(u);
	},
	fields: [...ALT_2, DIS, ACTIVE, MODE, CRSR],
});
