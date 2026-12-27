import {defineScreen, place, START_UP_MS, wait} from '../../../generator/api.ts';

defineScreen(import.meta.url, {
	title: 'The VFR-only warning page',
	boot: {
		position: place('KSEA'),
		panelXml: '<PlaneHTMLConfig><Instrument><Name>KLN89</Name><Approval>VFR</Approval></Instrument></PlaneHTMLConfig>',
	},
	steps: async u => {
		u.panel.power();
		u.panel.power();
		await wait(START_UP_MS);
		// Approves the self test and leaves the Initialization page
		u.panel.ent();
		await u.ticks(4);
		u.panel.ent();
		await u.ticks(4);
	},
	fields: [
		{id: 'text', find: {re: /GPS For VFR Use Only/, area: 'F'}},
		{id: 'approach', find: {re: /GPS Approaches Disabled/, area: 'F'}},
		{id: 'acknowledge', find: {re: /Acknowledge\?/, area: 'F'}},
	],
});
