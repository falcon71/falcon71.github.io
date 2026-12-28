import {defineScreen, wait} from '../../../generator/api.ts';
import {GPSSatelliteState} from '@microsoft/msfs-sdk';
import {armedOnFinal, BOOT, moveTo, onFinal} from '../states.ts';

// RAIM is available now, but the prediction for the FAF and the MAP lacks satellites: every satellite but three is
// inhibited on the prediction only, so that the unit refuses to activate the approach
defineScreen(import.meta.url, {
	title: 'The message page with RAIM Not Available APR Mode Inhibited',
	keepMessages: true,
	boot: BOOT,
	steps: async u => {
		const aircraft = await armedOnFinal(u);
		const gps = u.props().gps;
		const satellites = gps.gpsSatComputer.getSatellites();
		const kept = satellites
			.filter(s => s.state.get() === GPSSatelliteState.InUse || s.state.get() === GPSSatelliteState.InUseDiffApplied)
			.slice(0, 3);
		for (const s of satellites) {
			if (!kept.includes(s)) gps.raimPrediction.setSatelliteInhibit(s.prn, true);
		}
		moveTo(aircraft, onFinal(1.7), 100, aircraft.trackTrue);
		await wait(4000);
		u.panel.msg();
		await u.ticks();
	},
	fields: [
		{id: 'message', find: [{area: 'F', row: 0}, {area: 'F', row: 1}, {area: 'F', row: 2}]},
	],
});
