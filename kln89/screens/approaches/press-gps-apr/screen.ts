import {defineScreen, wait} from '../../../generator/api.ts';
import {GPSSatelliteState} from '@microsoft/msfs-sdk';
import {keepSatellites} from '../../../../vendor/kln89/kln89/test/harness/satellites';
import {activeOnFinal, BOOT} from '../states.ts';

// Three satellites and the altitude input keep the position but give no RAIM; after 2 minutes without RAIM the unit
// flags its navigation in approach active mode
defineScreen(import.meta.url, {
	title: 'The message page with Press GPS APR for NAV',
	keepMessages: true,
	boot: BOOT,
	steps: async u => {
		const aircraft = await activeOnFinal(u);
		// Slow, so that the FAF still lies ahead after the 2 minutes
		aircraft.groundspeedKt = 40;
		const inUse = u.props().gps.gpsSatComputer.getSatellites()
			.filter(s => s.state.get() === GPSSatelliteState.InUse || s.state.get() === GPSSatelliteState.InUseDiffApplied);
		keepSatellites(u.props(), inUse.slice(0, 3).map(s => s.prn));
		await wait(130_000);
		u.panel.msg();
		await u.ticks();
	},
	fields: [
		{id: 'message', find: [{area: 'F', row: 0}]},
		{id: 'raim', find: [{area: 'F', row: 1}, {area: 'F', row: 2}]},
	],
});
