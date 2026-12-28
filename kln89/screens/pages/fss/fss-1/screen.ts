import {FacilityFrequencyType, ICAO, type AirportFacility, type FacilityFrequency} from '@microsoft/msfs-sdk';
import {defineScreen, place, wait, type HeadlessUnit} from '../../../../generator/api.ts';
import {ACTIVE, DIS, MODE, PAGE} from '../../../shared/status-column.ts';

/**
 * The FAA extract files no flight service frequencies under the airports, so FSS? finds no point of contact in it. The
 * simulator's data gives KSEA the flight service frequency SEATTLE 122.50 (the maintainer's check in the simulator,
 * 2026-11-30). This screen gives KSEA that frequency; it is a synthetic example that may go stale with the simulator's
 * data (maintainer, 2026-11-30).
 */
function addSeattleFss(u: HeadlessUnit): void {
	const ksea = u.navdata.all().find(f => f.icaoStruct.ident === 'KSEA' && 'runways' in f) as AirportFacility | undefined;
	if (ksea === undefined) throw new Error('KSEA is not in the navdata');
	const fss: FacilityFrequency = {
		name: 'SEATTLE', icao: '', icaoStruct: ICAO.emptyValue(), freqMHz: 122.5, freqBCD16: 0, type: FacilityFrequencyType.FSS,
	};
	(ksea as {frequencies: readonly FacilityFrequency[]}).frequencies = [...ksea.frequencies, fss];
}

defineScreen(import.meta.url, {
	title: 'FSS 1 page with the flight service station of Seattle',
	boot: {position: place('KSEA')},
	steps: async u => {
		addSeattleFss(u);
		// The nearest airport list takes the frequency at its next search
		await wait(20000);
		u.panel.nrst();
		await u.ticks(4);
		u.panel.outer(6);
		await u.ticks(4);
		u.panel.ent();
		await u.ticks(8);
	},
	fields: [
		{id: 'station', find: {re: /SEATTLE FSS/, area: 'P', row: 0}},
		{id: 'frequency', find: {re: /122\.50/, area: 'P'}},
		DIS,
		ACTIVE,
		MODE,
		PAGE,
	],
});
