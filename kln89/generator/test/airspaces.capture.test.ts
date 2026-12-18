// The tests of kln90b/generator/test/airspaces.capture.test.ts about the airspaces of the extract, unchanged, against
// this generator's binding of the extract; the test of the KLN 90B's screen storage is left out.
import {describe, expect, it} from 'vitest';
import {BoundaryAltitudeType, BoundaryType, UnitType} from '@microsoft/msfs-sdk';
import {airspacesOf, loadAirspaces, loadExtract} from '../lib/navdata.ts';

const boundaries = () => airspacesOf(loadAirspaces(), loadExtract());
const feet = (meters: number) => Math.round(UnitType.METER.convertTo(meters, UnitType.FOOT));

describe('the airspaces of the extract', () => {
	it('gives each Center the first frequency of its ARTCC', () => {
		const centers = boundaries().filter(b => b.type === BoundaryType.Center);
		expect(centers.map(b => b.name)).toEqual(['KZLC SALT LAKE CITY', 'KZSE SEATTLE']);
		expect(centers.map(b => (b as any).frequency)).toEqual([
			{freqMHz: 128.35, name: 'SALT LAKE CITY'}, {freqMHz: 124.85, name: 'SEATTLE'},
		]);
	});

	it('throws for a Center whose ARTCC has no frequency, naming it', () => {
		const x = {...loadExtract(), centers: loadExtract().centers.filter(c => c.artcc !== 'ZSE')};
		expect(() => airspacesOf(loadAirspaces(), x)).toThrow(/SEATTLE.*ZSE/);
	});

	it('maps the kinds to the boundary types and the limits to their references', () => {
		const all = boundaries();
		const a = all.find(b => b.name === 'SEATTLE CLASS B' && b.type === BoundaryType.ClassB && b.minAlt === 0 && feet(b.maxAlt) === 10000)!;
		expect(a.minAltType).toBe(BoundaryAltitudeType.AGL);
		expect(a.maxAltType).toBe(BoundaryAltitudeType.MSL);
		const center = all.find(b => b.type === BoundaryType.Center)!;
		expect(center.minAltType).toBe(BoundaryAltitudeType.AGL);
		expect(center.maxAltType).toBe(BoundaryAltitudeType.Unlimited);
		expect(all.some(b => b.type === BoundaryType.ClassC)).toBe(true);
	});
});
