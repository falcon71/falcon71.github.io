import {defineScreen} from '../../../../generator/api.ts';
import {ACTIVE, CRSR, DIS, MODE} from '../../../shared/status-column.ts';
import {ALT_2, boot, fly, openAlt2} from '../../../vnav/vnav-state.ts';

// A climb to 9,000 ft: the selected altitude alone is entered, the rest is as at power-on on a new unit
defineScreen(import.meta.url, {
	title: 'ALT 2 as the ALT button opens it, with the cursor on the selected altitude',
	boot: boot(40),
	steps: async u => {
		await fly(u, 40);
		await openAlt2(u);
		u.panel.inner(90);
		await u.ticks();
	},
	fields: [...ALT_2, DIS, ACTIVE, MODE, CRSR],
});
