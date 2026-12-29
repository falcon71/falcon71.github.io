import {defineScreen} from '../../../../generator/api.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';
import {ALT_2, boot, enterDescent, fly} from '../../../vnav/vnav-state.ts';

// Approved for visual flight only: an IFR unit without an altitude input lists a message of its own
const NO_ALTITUDE = '<PlaneHTMLConfig><Instrument><Name>KLN89</Name><Approval>VFR</Approval><Input><AltimeterInterfaced>false</AltimeterInterfaced></Input></Instrument></PlaneHTMLConfig>';

defineScreen(import.meta.url, {
	title: 'ALT 2 without an altitude input',
	boot: {...boot(40), panelXml: NO_ALTITUDE},
	steps: async u => {
		await fly(u, 40);
		await enterDescent(u);
		// Back to the selected altitude, and one step further to the indicated altitude, here 7,500 ft
		u.panel.outer(-4);
		u.panel.inner(75);
		u.panel.crsr();
		await u.ticks();
	},
	fields: [
		// The colon in front of the indicated altitude belongs to the entry
		...ALT_2.map(f => f.id === 'ind' ? {id: 'ind', find: {re: /:\d{5}(?= to)/, area: 'P' as const, row: 1}} : f),
		DIS, ACTIVE, MODE, PAGE,
	],
});
