import {FacilityFrequencyType, ICAO, type AirportFacility, type FacilityFrequency} from '@microsoft/msfs-sdk';
import {defineScreen, place, wait, NEAREST_SEARCH_WAIT_MS} from '../../../../generator/api.ts';
import type {HeadlessUnit} from '../../../../../vendor/kln90b/test/harness/boot';

/**
 * The FAA extract files no flight service frequencies under the airports, so OTH 1 finds no point of contact in it. The
 * simulator's data gives KSEA the flight service frequency SEATTLE 122.50, and OTH 1 shows it at KSEA (the maintainer's
 * check in the simulator, 2026-11-30). This screen gives KSEA that frequency, as the kln90b test of OTH 1 builds one; it
 * is a synthetic example that may go stale with the simulator's data (maintainer, 2026-11-30).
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
	title: 'OTH 1 page with the flight service station of Seattle',
	show: 'left',
	boot: {position: place('KSEA')},
	steps: async u => {
		addSeattleFss(u);
		// The nearest airport list takes the frequency at its next search
		await wait(NEAREST_SEARCH_WAIT_MS);
		await u.panel.selectPage('L', 'OTH 1');
	},
	fields: [
		{id: 'station', find: {re: /SEATTLE FSS/, area: 'L', row: 0}},
		{id: 'frequency', find: {re: /122\.50/, area: 'L'}},
		{id: 'page', find: {re: /OTH 1/, area: 'S'}},
	],
});
