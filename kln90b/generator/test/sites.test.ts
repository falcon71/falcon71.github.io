import {describe, expect, it} from 'vitest';
// @ts-ignore: plain ES module without declarations
import {extractSites, interconnectPorts, summarizeSites} from '../lib/sites.mjs';

const LVARS = [
	{constant: 'LVAR_XTK', name: 'L:KLN90B_XTK', deprecated: false},
	{constant: 'LVAR_MODE', name: 'L:KLN90B_Mode', deprecated: true},
	{constant: 'LVAR_BRIGHTNESS', name: 'L:KLN90B_Brightness', deprecated: false},
];
const PORTS = new Set(['navData', 'arinc429Tx', 'sim', 'rs232In', 'power']);

const file = (path: string, text: string) => ({path, text});
const sitesOf = (text: string, path = 'kln90b/Sensors.ts') => extractSites([file(path, text)], LVARS, PORTS);

describe('extractSites', () => {
	it('resolves a local constant to its port and tells a GPS SimVar from the rest', () => {
		const sites = sitesOf(`
			class A {
				tick() {
					const gpsNavData = this.interconnect.gps(this.interconnect.navData);
					gpsNavData.write('GPS WP DISTANCE', SimVarValueType.Meters, UnitType.NMILE.convertTo(d, UnitType.METER));
					this.interconnect.arinc429Tx.write(LVAR_XTK, SimVarValueType.NM, 0);
				}
			}`);
		expect(sites).toEqual([
			{access: 'write', name: 'GPS WP DISTANCE', kind: 'simvar', valueType: 'Meters', port: 'navData', gated: true, receiver: false, dynamic: false},
			{access: 'write', name: 'L:KLN90B_XTK', kind: 'lvar', valueType: 'NM', port: 'arinc429Tx', gated: false, receiver: false, dynamic: false},
		]);
	});

	it('reads the one-line form and K events and direct calls', () => {
		const sites = sitesOf(`
			this.interconnect.gps(this.interconnect.sim).write('GPS OVERRIDDEN', SimVarValueType.Bool, true);
			this.interconnect.arinc429Tx.write('K:VOR1_SET', SimVarValueType.Number, obs);
			SimVar.SetSimVarValue(LVAR_BRIGHTNESS, SimVarValueType.Number, 1).then(() => 1);
			const b = SimVar.GetSimVarValue(LVAR_BRIGHTNESS, SimVarValueType.Number);`);
		expect(sites.map((s: any) => [s.access, s.name, s.kind, s.port, s.gated])).toEqual([
			['write', 'GPS OVERRIDDEN', 'simvar', 'sim', true],
			['write', 'K:VOR1_SET', 'kevent', 'arinc429Tx', false],
			['write', 'L:KLN90B_Brightness', 'lvar', 'direct', false],
			['read', 'L:KLN90B_Brightness', 'lvar', 'direct', false],
		]);
	});

	it('does not catch commented-out code', () => {
		const sites = sitesOf(`
			//SimVar.SetSimVarValue('GPS OBS ACTIVE', SimVarValueType.Bool, false);
			/* this.interconnect.sim.write('GPS COMMENTED', SimVarValueType.Bool, true); */
			SimVar.SetSimVarValue('GPS REAL', SimVarValueType.Bool, true);`);
		expect(sites.map((s: any) => s.name)).toEqual(['GPS REAL']);
	});

	it('reads templates and the two dynamic names, and marks reads of the receiver model', () => {
		const sensors = sitesOf(`
			this.interconnect.rs232In.read(\`ENG FUEL FLOW PPH:\${i}\`, SimVarValueType.PPH);
			this.interconnect.power.read(this.settings.input.electricitySimVar, SimVarValueType.Bool);`);
		expect(sensors.map((s: any) => [s.name, s.dynamic, s.receiver])).toEqual([
			['ENG FUEL FLOW PPH:<i>', false, false],
			['<Input.ElectricitySimVar>', true, false],
		]);
		const gps = sitesOf(`SimVar.GetSimVarValue('PLANE LATITUDE', SimVarValueType.Degree);`, 'kln90b/Gps.ts');
		expect(gps.map((s: any) => [s.name, s.receiver])).toEqual([['PLANE LATITUDE', true]]);
	});

	it('leaves out the implementation of the ports and ignores a write with one argument', () => {
		expect(sitesOf(`SimVar.SetSimVarValue(simVar, unit, value);`, 'kln90b/Interconnect.ts')).toEqual([]);
		expect(sitesOf(`class A { m() { this.write(true); } }`)).toEqual([]);
	});

	it('stops at a form it does not know', () => {
		expect(() => sitesOf(`foo.write('X', SimVarValueType.Bool, true);`)).toThrow(/foo is no local constant/);
		expect(() => sitesOf(`this.interconnect.bogus.write('X', SimVarValueType.Bool, true);`)).toThrow(/no port of the Interconnect/);
		expect(() => sitesOf(`this.output.write('X', SimVarValueType.Bool, true);`)).toThrow(/this.output is in a form/);
		expect(() => sitesOf(`SimVar.SetSimVarValue(name, SimVarValueType.Bool, true);`)).toThrow(/the name name is in a form/);
		expect(() => sitesOf(`SimVar.SetSimVarValue('X', 'bool', true);`)).toThrow(/no SimVarValueType member/);
		expect(() => sitesOf(`Other.SetSimVarValue('X', SimVarValueType.Bool, true);`)).toThrow(/no call of SimVar/);
		expect(() => sitesOf(`this.interconnect.sim.write('X', SimVarValueType.Bool);`)).toThrow(/2 arguments, 3 expected/);
		expect(() => sitesOf(`this.interconnect.sim.write(\`A\${a.b}\`, SimVarValueType.Bool, 1);`)).toThrow(/no plain identifier/);
		expect(() => sitesOf(`const x = this.interconnect.gps(this.interconnect.gps(this.interconnect.sim)); x.write('X', SimVarValueType.Bool, 1);`)).toThrow(/already gated/);
	});

	it('stops at an LVar used any other way', () => {
		expect(() => sitesOf(`const name = LVAR_XTK;`)).toThrow(/LVAR_XTK is used in a form/);
		expect(() => sitesOf(`const name = "L:KLN90B_XTK";`)).toThrow(/used in a form/);
		expect(() => sitesOf(`SimVar.SetSimVarValue(LVAR_UNKNOWN, SimVarValueType.Bool, 1);`)).toThrow(/LVAR_UNKNOWN is no constant of LVars.ts/);
		expect(() => sitesOf(`SimVar.SetSimVarValue('L:KLN90B_Other', SimVarValueType.Bool, 1);`)).toThrow(/does not declare/);
		expect(() => sitesOf(`SimVar.GetSimVarValue('K:GPS_OBS_ON', SimVarValueType.Bool);`)).toThrow(/is read/);
	});

	it('stops at the other ways to send a K event or to call SimVar', () => {
		expect(() => sitesOf(`keyEventManager.triggerKey('K:GPS_OBS_ON', 1);`)).toThrow(/triggerKey/);
		expect(() => sitesOf(`SimVar.SetSimVarValueFast('X', SimVarValueType.Bool, 1);`)).toThrow(/SetSimVarValueFast/);
		expect(() => sitesOf(`Foo.GetGameVarValue('X', 'Bool');`)).toThrow(/GetGameVarValue/);
		expect(() => sitesOf(`Coherent.call('TRIGGER_KEY_EVENT', 'GPS_OBS_ON', 1);`)).toThrow(/TRIGGER_KEY_EVENT/);
		expect(() => sitesOf(`const e = 'K:GPS_OBS_ON';`)).toThrow(/"K:GPS_OBS_ON" is a K event sent in a form/);
		expect(() => sitesOf('const e = `K:GPS_${n}`;')).toThrow(/builds a name in a form/);
		expect(() => sitesOf('const e = `L:KLN90B_${n}`;')).toThrow(/builds a name in a form/);
	});

	it('lets an import of an LVar constant pass', () => {
		expect(sitesOf(`import {LVAR_XTK} from "./LVars";`)).toEqual([]);
	});
});

describe('summarizeSites', () => {
	const sites = sitesOf(`
		class A {
			a() {
				this.interconnect.arinc429Tx.write(LVAR_XTK, SimVarValueType.NM, 1);
				this.interconnect.arinc429Tx.write(LVAR_XTK, SimVarValueType.NM, 0);
				this.interconnect.gps(this.interconnect.sim).write('GPS OVERRIDDEN', SimVarValueType.Bool, true);
				this.interconnect.sim.write('GPS OVERRIDDEN', SimVarValueType.Bool, false);
				this.interconnect.sim.write('K:GPS_OBS_ON', SimVarValueType.Bool, true);
				SimVar.GetSimVarValue(LVAR_MODE, SimVarValueType.Enum);
				SimVar.SetSimVarValue(LVAR_BRIGHTNESS, SimVarValueType.Number, 1);
				SimVar.GetSimVarValue(LVAR_BRIGHTNESS, SimVarValueType.Number);
				this.interconnect.rs232In.read('FUEL', SimVarValueType.Pounds);
				SimVar.GetSimVarValue('FUEL', SimVarValueType.Gallons);
			}
		}`);
	const lists = summarizeSites(sites, LVARS);

	it('decides the direction of an LVar from its sites, once for each name however often it is written', () => {
		expect(lists.lvars).toEqual([
			{name: 'L:KLN90B_XTK', direction: 'written', valueTypes: ['NM'], writeVia: [{port: 'arinc429Tx', gated: false}], readVia: [], deprecated: false},
			{name: 'L:KLN90B_Mode', direction: 'read', valueTypes: ['Enum'], writeVia: [], readVia: ['direct'], deprecated: true},
			{name: 'L:KLN90B_Brightness', direction: 'both', valueTypes: ['Number'], writeVia: [{port: 'direct', gated: false}], readVia: ['direct'], deprecated: false},
		]);
	});

	it('lists a SimVar once with every way it is written, and separates K events', () => {
		expect(lists.simVarsWritten).toEqual([
			{name: 'GPS OVERRIDDEN', valueTypes: ['Bool'], writeVia: [{port: 'sim', gated: false}, {port: 'sim', gated: true}]},
		]);
		expect(lists.kEvents).toEqual([{name: 'K:GPS_OBS_ON', valueTypes: ['Bool'], writeVia: [{port: 'sim', gated: false}]}]);
	});

	it('lists a read SimVar once with its ports and types', () => {
		expect(lists.simVarsRead).toEqual([
			{name: 'FUEL', valueTypes: ['Gallons', 'Pounds'], readVia: ['direct', 'rs232In'], source: 'interface'},
		]);
	});

	it('marks a SimVar named by a panel.xml key as dynamic, and no other', () => {
		const dynamic = summarizeSites(sitesOf(`
			this.interconnect.power.read(this.settings.input.electricitySimVar, SimVarValueType.Bool);
			this.interconnect.rs232In.read('FUEL', SimVarValueType.Pounds);`), []).simVarsRead;
		expect(dynamic).toEqual([
			{name: '<Input.ElectricitySimVar>', valueTypes: ['Bool'], readVia: ['power'], source: 'interface', dynamic: true},
			{name: 'FUEL', valueTypes: ['Pounds'], readVia: ['rs232In'], source: 'interface'},
		]);
	});

	it('gives a name the source of its aircraft-facing reads, not of the receiver model alone', () => {
		const read = (path: string, text: string) => extractSites([file(path, text)], LVARS, PORTS);
		const sourceOf = (...sites: any[]) => (summarizeSites(sites.flat(), []).simVarsRead[0] as any).source;
		const inGps = read('kln90b/Gps.ts', `SimVar.GetSimVarValue('T', SimVarValueType.Seconds);`);
		const direct = read('kln90b/KLN90BCore.ts', `SimVar.GetSimVarValue('T', SimVarValueType.Seconds);`);
		const ported = read('kln90b/Sensors.ts', `this.interconnect.rs232In.read('T', SimVarValueType.Seconds);`);
		expect(sourceOf(inGps)).toBe('receiver');
		expect(sourceOf(inGps, direct)).toBe('direct');
		expect(sourceOf(direct, ported)).toBe('interface');
		expect(sourceOf(inGps, ported)).toBe('interface');
	});

	it('leaves ports and gating out for a release without an Interconnect', () => {
		const lists = summarizeSites(sites, LVARS, {withPorts: false});
		expect(lists.simVarsWritten).toEqual([{name: 'GPS OVERRIDDEN', valueTypes: ['Bool'], writeVia: []}]);
		expect(lists.lvars.map((l: any) => [l.writeVia, l.readVia])).toEqual([[[], []], [[], []], [[], []]]);
		expect(lists.simVarsRead).toEqual([{name: 'FUEL', valueTypes: ['Gallons', 'Pounds'], readVia: [], source: 'other'}]);
	});

	it('stops at an LVar the unit never writes or reads in a known form', () => {
		expect(() => summarizeSites([], LVARS)).toThrow(/L:KLN90B_XTK is declared in LVars.ts, but/);
	});
});

describe('interconnectPorts', () => {
	it('lists the public fields and getters of the Interconnect, not the private ones or the methods', () => {
		const text = `
			export class Interconnect {
				public readonly navData: OutputPort = x;
				private readonly pass = y;
				public get rmi(): OutputPort { return z; }
				public gps(port: OutputPort) { return port; }
			}
			export class Other { public readonly nope = 1; }`;
		expect([...interconnectPorts(text)]).toEqual(['navData', 'rmi']);
	});

	it('stops without an Interconnect class', () => {
		expect(() => interconnectPorts('export class Other {}')).toThrow(/no ports/);
	});
});
