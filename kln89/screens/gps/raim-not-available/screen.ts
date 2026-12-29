import {defineScreen, place, wait} from '../../../generator/api.ts';
import {keepSatellites} from '../../../../vendor/kln89/kln89/test/harness/satellites';
import {GPSSatelliteState} from '@microsoft/msfs-sdk';

// Three satellites and the altitude input are a position but only four measurements, too few for RAIM. The message
// follows after more than 10 s; the SDK takes up to 5 s to drop the other satellites
defineScreen(import.meta.url, {
	title: 'The message page with RAIM Not Available',
	keepMessages: true,
	boot: {position: place('KSEA')},
	steps: async u => {
		const inUse = u.props().gps.gpsSatComputer.getSatellites()
			.filter(s => s.state.get() === GPSSatelliteState.InUse || s.state.get() === GPSSatelliteState.InUseDiffApplied);
		keepSatellites(u.props(), inUse.slice(0, 3).map(s => s.prn));
		await wait(30_000);
		u.panel.msg();
		await u.ticks();
	},
	fields: [
		{id: 'message', find: [{area: 'F', row: 0}, {area: 'F', row: 1}]},
	],
});
