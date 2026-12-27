import {defineScreen, place, START_UP_MS, wait} from '../../../generator/api.ts';

defineScreen(import.meta.url, {
	title: 'The Fuel on Board page',
	boot: {
		position: place('KSEA'),
		// A fuel management system that does not send the fuel on board
		panelXml: '<PlaneHTMLConfig><Instrument><Name>KLN89</Name><Input><FuelComputer><IsInterfaced>true</IsInterfaced>'
			+ '<FOBTransmitted>false</FOBTransmitted></FuelComputer></Input></Instrument></PlaneHTMLConfig>',
	},
	steps: async u => {
		u.panel.power();
		u.panel.power();
		await wait(START_UP_MS);
		// Approves the self test, leaves the Initialization page and acknowledges the Database page
		u.panel.ent();
		await u.ticks(4);
		u.panel.ent();
		await u.ticks(4);
		u.panel.ent();
		await u.ticks(4);
		// An amount entered on the number, and ENT back to Ok?
		u.panel.outer(-2);
		u.panel.inner(38);
		u.panel.ent();
		await u.ticks(4);
	},
	fields: [
		{id: 'title', find: {re: /Enter Total FOB/, area: 'F'}},
		{id: 'fob', find: {re: /\d{4} GAL/, area: 'F'}},
		{id: 'full', find: {re: /Full\?/, area: 'F'}},
		{id: 'ok', find: {re: /Ok\?/, area: 'F'}},
	],
});
