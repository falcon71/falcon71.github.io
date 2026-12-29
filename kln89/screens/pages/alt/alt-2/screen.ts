import {defineScreen} from '../../../../generator/api.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';
import {ALT_2, boot, enterDescent, fly} from '../../../vnav/vnav-state.ts';

defineScreen(import.meta.url, {
	title: 'ALT 2 with a descent entered and VNAV inactive',
	boot: boot(40),
	steps: async u => {
		await fly(u, 40);
		await enterDescent(u);
		u.panel.crsr();
		await u.ticks();
	},
	fields: [...ALT_2, DIS, ACTIVE, MODE, PAGE],
});
