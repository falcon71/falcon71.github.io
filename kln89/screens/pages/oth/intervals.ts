// A state of the unit that screens share: a RAIM prediction with several intervals. The satellites of the simulation
// give none, so the prediction's own objects are set up as test/render/Oth3Page.test.ts of the submodule does: a good
// sky at every time of the series but the third to the fourth sample (ETA -5 and ETA), which see no satellite.
import {vi} from 'vitest';
import {showPage, wait, type HeadlessUnit} from '../../../generator/api.ts';
import {stubSatellites} from '../../../../vendor/kln89/klncore/testing/gps/predictionStub';
import {fly} from '../../shared/kpdx-ksea.ts';

const MINUTE_MS = 60000;
const GOOD_SKY: readonly [number, number][] = [[0, 0], [45, 0], [45, 90], [45, 180], [45, 270], [70, 45], [70, 135], [70, 225], [70, 315]];

export async function showIntervals(u: HeadlessUnit): Promise<void> {
	await fly(u);
	const context = u.props().gps.raimPrediction;
	const good = stubSatellites(GOOD_SKY);
	let first = Infinity;
	let time = 0;
	vi.spyOn(context, 'setPosition').mockImplementation((_lat, _lon, _alt, t) => {
		// A new series starts at its earliest time again
		if (t <= time) first = t;
		first = Math.min(first, t);
		time = t;
		return context;
	});
	vi.spyOn(context, 'predict').mockImplementation(() => context);
	vi.spyOn(context, 'getSatellites').mockImplementation(() => {
		const minute = Math.round((time - first) / MINUTE_MS);
		return minute === 10 || minute === 15 ? [] : good;
	});
	await showPage(u, 'OTH', 3);
	await wait(12_000);
}
