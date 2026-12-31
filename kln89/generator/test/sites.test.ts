import {describe, expect, it} from 'vitest';
// @ts-ignore: plain ES module without declarations
import {createProject} from '../lib/project.mjs';
// @ts-ignore: plain ES module without declarations
import {extractSites, interconnectPorts, summarizeSites} from '../lib/sites.mjs';
// @ts-ignore: plain ES module without declarations
import {memorySource} from '../lib/source.mjs';

const LVARS = [
	{constant: 'POWER', name: 'L:KLN90B_Power', deprecated: false},
	{constant: 'MODE', name: 'L:KLN90B_Mode', deprecated: true},
	{constant: 'VOLUME', name: 'L:KLN90B_Volume', deprecated: false},
];

const INTERCONNECT = `
export class Interconnect implements AircraftInputPorts {
	public readonly analogNav: OutputPort = new SimVarOutput("a");
	public readonly sim: OutputPort = new SimVarOutput("sim");
	public readonly power: InputPort = new SimVarInput("p");
	public readonly rs232In: InputPort = new SimVarInput("r");
	public readonly grayCode: InputPort = new SimVarInput("g");
	private readonly hidden: InputPort = new SimVarInput("h");
	constructor(private readonly settings: Settings) {}
	public gps(port: OutputPort): OutputPort { return this.writesGpsSimVars ? port : NULL_OUTPUT; }
	public get writesGpsSimVars(): boolean { return this.settings.output.writeGPSSimVars; }
	public get airdata(): InputPort { return this.rs232In; }
	public get bus(): OutputPort { return this.settings.a ? this.sim : this.analogNav; }
}
class SimVarOutput {
	public write(simVar: string, unit: string, value: number): void { SimVar.SetSimVarValue(simVar, unit, value); }
}`;

const CONFIG = {
	ports: ['this.interconnect', 'this.ports'],
	portClass: {file: 'unit/Interconnect.ts', class: 'Interconnect', choosing: ['bus'], gateHash: 'ef7cad7b96cf'},
	gate: 'gps',
	portFiles: ['unit/Interconnect.ts'],
	lvars: {file: 'unit/LVars.ts', object: 'lvars', function: 'lvarNames'},
	dynamicNames: {},
	sdk: {file: 'sdk.js', known: {Loader: 'a reason'}},
	coherentCalls: ['FOCUS'],
	receiverFolder: 'core/gps/',
};
const SDK = `
class Harmless {
    /** SimVar.GetSimVarValue('X') */
    get() { return 1; } // SimVar.GetSimVarValue
}
class Loader {
    get() { return SimVar.GetGameVarValue('X'); }
}
class Direct {
    get() { return SimVar.GetSimVarValue('X'); }
}
class Furthest extends Indirect {
}
class Indirect {
    constructor() { this.provider = new Direct(); }
}
function sendsKey(manager) {
    manager.triggerKey('X');
}
`;
const LVARS_FILE = 'export function lvarNames(prefix: string) { return {POWER: `L:${prefix}Power`}; }\nexport const DEFAULT_LVARS = lvarNames("X_");\nexport const OTHER = 3;';

const sitesOfFiles = (files: Record<string, string>, config = {}) => {
	const all: Record<string, string> = {'unit/Interconnect.ts': INTERCONNECT, 'unit/LVars.ts': LVARS_FILE, ...files, 'sdk.js': SDK};
	const project = createProject(memorySource(all));
	return extractSites(project, Object.keys(all).filter(name => name !== 'sdk.js').map(project.file), LVARS, {...CONFIG, ...config});
};
const sitesOf = (text: string, config = {}) => sitesOfFiles({'unit/A.ts': text}, config);
const brief = (sites: any[]) => sites.map(s => [s.access, s.name, s.valueType, s.port, s.gated]);

describe('interconnectPorts', () => {
	const portsOf = (text: string) => interconnectPorts(createProject(memorySource({'i.ts': text})), {file: 'i.ts', class: 'Interconnect', choosing: ['bus']});

	it('lists the public ports, a getter that only returns another port as that port', () => {
		expect([...portsOf(INTERCONNECT)]).toEqual([
			['analogNav', 'analogNav'], ['sim', 'sim'], ['power', 'power'], ['rs232In', 'rs232In'], ['grayCode', 'grayCode'],
			['airdata', 'rs232In'], ['bus', 'bus'],
		]);
	});

	it('stops without the class, without a port, at a member with no type and at a second name of no port', () => {
		expect(() => portsOf('export class Other {}')).toThrow(/i.ts: no class Interconnect/);
		expect(() => portsOf('export class Interconnect { a: number = 1; }')).toThrow(/has no ports/);
		expect(() => portsOf('export class Interconnect {\n a = new SimVarOutput("a"); }')).toThrow(/i.ts:2: a has no type/);
		expect(() => portsOf('export class Interconnect { get a(): InputPort { return this.b; } }')).toThrow(/the port a returns b/);
		expect(() => portsOf('export class Interconnect { p: InputPort = x; get a(): InputPort { return this.b; } get b(): InputPort { return this.p; } }')).toThrow(/the port a returns b/);
	});

	it('stops at a getter that chooses a port in a way it was not told of', () => {
		expect(() => portsOf('export class Interconnect { p: OutputPort = x;\n get gpsSim(): OutputPort { return this.on ? this.p : NULL_OUTPUT; } }'))
			.toThrow(/i.ts:2: the port gpsSim is chosen in a form/);
	});
});

describe('extractSites', () => {
	it('reads writes and reads through ports, gated and not, in one line and through a constant', () => {
		expect(brief(sitesOf(`class A {
			tick() {
				const gps = this.interconnect.gps(this.interconnect.analogNav);
				gps.write('GPS WP CROSS TRK', SimVarValueType.Meters, 1);
				this.interconnect.gps(this.interconnect.sim).write('GPS OVERRIDDEN', SimVarValueType.Bool, true);
				this.interconnect.sim.write('GPS OVERRIDDEN', SimVarValueType.Bool, false);
				if (this.ports.power.isReceiving) this.ports.power.read('VOLTAGE', SimVarValueType.Volts);
				this.ports.airdata.read('AIRSPEED TRUE', SimVarValueType.Knots);
				this.interconnect.bus.write('GPS X', SimVarValueType.Bool, false);
			}
		}`))).toEqual([
			['write', 'GPS WP CROSS TRK', 'Meters', 'analogNav', true],
			['write', 'GPS OVERRIDDEN', 'Bool', 'sim', true],
			['write', 'GPS OVERRIDDEN', 'Bool', 'sim', false],
			['read', 'VOLTAGE', 'Volts', 'power', false],
			['read', 'AIRSPEED TRUE', 'Knots', 'rs232In', false],
			['write', 'GPS X', 'Bool', 'bus', false],
		]);
	});

	it('takes the constant of the innermost block', () => {
		expect(brief(sitesOf(`function f() {
			const p = this.interconnect.sim;
			{
				const p = this.interconnect.gps(this.interconnect.analogNav);
				p.write('INNER', SimVarValueType.Bool, 1);
			}
			p.write('OUTER', SimVarValueType.Bool, 1);
		}`))).toEqual([['write', 'INNER', 'Bool', 'analogNav', true], ['write', 'OUTER', 'Bool', 'sim', false]]);
	});

	it('tells apart two constants of one name, and a parameter from the constant around it', () => {
		expect(brief(sitesOf(`function f() {
			{ const p = this.interconnect.sim; p.write('A', SimVarValueType.Bool, 1); { const p = 3; foo(p); } }
		}`))).toEqual([['write', 'A', 'Bool', 'sim', false]]);
		expect(() => sitesOf(`const p = this.interconnect.sim;\nconst f = (p) => p.write('A', SimVarValueType.Bool, 1);`)).toThrow(/unit\/A.ts:2: the port p is in a form/);
	});

	it('reads direct calls, a value type given as a string and both names of a condition', () => {
		expect(brief(sitesOf(`
			const gallons = SimVar.GetSimVarValue("FUEL TOTAL CAPACITY", "gallons");
			SimVar.SetSimVarValue('L:KLN90B_Power', SimVarValueType.Bool, 1);
			this.interconnect.gps(this.interconnect.sim).write(on ? 'K:GPS_OBS_ON' : (off ? 'K:GPS_OBS_OFF' : 'K:THIRD'), SimVarValueType.Bool, true);`))).toEqual([
			['read', 'FUEL TOTAL CAPACITY', 'gallons', 'direct', false],
			['write', 'L:KLN90B_Power', 'Bool', 'direct', false],
			['write', 'K:GPS_OBS_ON', 'Bool', 'sim', true],
			['write', 'K:GPS_OBS_OFF', 'Bool', 'sim', true],
			['write', 'K:THIRD', 'Bool', 'sim', true],
		]);
	});

	it('gives each site its kind, its file and line, and marks the receiver', () => {
		expect(sitesOfFiles({
			'unit/A.ts': `\nSimVar.GetSimVarValue('K', SimVarValueType.Bool);`,
			'core/gps/Gps.ts': `SimVar.GetSimVarValue('PLANE LATITUDE', SimVarValueType.Degree);`,
		})).toEqual([
			{access: 'read', name: 'K', kind: 'simvar', valueType: 'Bool', port: 'direct', gated: false, receiver: false, dynamic: false, at: 'unit/A.ts:2'},
			{access: 'read', name: 'PLANE LATITUDE', kind: 'simvar', valueType: 'Degree', port: 'direct', gated: false, receiver: true, dynamic: false, at: 'core/gps/Gps.ts:1'},
		]);
	});

	it('puts the constants of a module into a name', () => {
		expect(sitesOf('const ENGINE = 1;\nconst NAME = "GPS X";\nSimVar.GetSimVarValue(`ENG:${ENGINE}`, SimVarValueType.Bool);\nSimVar.GetSimVarValue(NAME, SimVarValueType.Bool);')
			.map((s: any) => s.name)).toEqual(['ENG:1', 'GPS X']);
	});

	it('stops when the gate of the ports is no longer the code that gates', () => {
		expect(() => sitesOfFiles({'unit/Interconnect.ts': INTERCONNECT.replace('this.writesGpsSimVars ? port : NULL_OUTPUT', 'port')})).toThrow(/gps has changed/);
	});

	it('reads a site in the file of the LVars, and stops at an LVar there outside the function', () => {
		expect(sitesOfFiles({'unit/LVars.ts': `${LVARS_FILE}\nSimVar.SetSimVarValue('GPS NEW', 'Bool', 1);`}).map((s: any) => s.name)).toEqual(['GPS NEW']);
		expect(() => sitesOfFiles({'unit/LVars.ts': `${LVARS_FILE}\nexport const EXTRA = "L:KLN90B_Extra";`})).toThrow(/unit\/LVars.ts:4: "L:KLN90B_Extra" is an LVar/);
	});

	it('takes a file for the receiver only by the folder it lies in', () => {
		expect(sitesOfFiles({'unit/core/gps/A.ts': `SimVar.GetSimVarValue('X', 'Bool');`}).map((s: any) => s.receiver)).toEqual([false]);
	});

	it('reads templates over identifiers and the names a panel.xml key gives', () => {
		const sites = sitesOf('this.ports.rs232In.read(`ENG FUEL FLOW PPH:${i}`, SimVarValueType.PPH);\nthis.ports.power.read(this.settings.busSimVar, SimVarValueType.Volts);',
			{dynamicNames: {'this.settings.busSimVar': 'Input.BusVoltageSimVar'}});
		expect(sites.map((s: any) => [s.name, s.dynamic])).toEqual([['ENG FUEL FLOW PPH:<i>', false], ['<Input.BusVoltageSimVar>', true]]);
	});

	it('follows an LVar as a member of the names and as an option it is passed on as', () => {
		expect(brief(sitesOfFiles({
			'unit/Hardware.ts': `class Hardware {
				private lvars: LVarNames | null = null;
				public setLVars(lvars: LVarNames): void {
					this.lvars = lvars;
					SimVar.SetSimVarValue(lvars.MODE, SimVarValueType.Enum, 1);
					if (this.lvars !== null) this.interconnect.sim.write(this.lvars!.VOLUME, SimVarValueType.Number, 1);
				}
			}
			const settings = {lvars: lvarNames("X")};
			hardware.setLVars(settings.lvars);
			new PowerSupply({powerLVar: settings.lvars.POWER});`,
			'core/PowerSupply.ts': 'SimVar.SetSimVarValue(this.options.powerLVar, SimVarValueType.Bool, on);',
		}))).toEqual([
			['write', 'L:KLN90B_Mode', 'Enum', 'direct', false],
			['write', 'L:KLN90B_Volume', 'Number', 'sim', false],
			['write', 'L:KLN90B_Power', 'Bool', 'direct', false],
		]);
	});

	it('follows a name through a local constant, but not through a variable or a parameter', () => {
		const config = {dynamicNames: {'this.settings.battery': 'Input.Battery'}};
		expect(brief(sitesOf(`function f() {
			const name = this.settings.battery;
			const on = name !== "" && !!this.interconnect.power.read(name, SimVarValueType.Bool);
		}`, config))).toEqual([['read', '<Input.Battery>', 'Bool', 'power', false]]);
		expect(() => sitesOf(`function f() {
			let name = this.settings.battery;
			this.interconnect.power.read(name, SimVarValueType.Bool);
		}`, config)).toThrow(/unit\/A.ts:3: the name name is in a form/);
		expect(() => sitesOf(`function f() {
			const name = this.settings.battery;
			return (name) => this.interconnect.power.read(name, SimVarValueType.Bool);
		}`, config)).toThrow(/unit\/A.ts:3: the name name is in a form/);
	});

	describe('a function that reads and writes the name it is given', () => {
		const SEED = `export function seed(lvar: string, unit: string, start: number): number {
			const current = Number(SimVar.GetSimVarValue(lvar, unit));
			if (!current) SimVar.SetSimVarValue(lvar, unit, start);
			return current;
		}`;
		const seeded = (text: string, seed = SEED) => sitesOfFiles({'unit/A.ts': text, 'core/seed.ts': seed}, {nameFunctions: {seed: 'core/seed.ts'}});

		it('is a site of each kind at every call', () => {
			expect(brief(seeded('seed(settings.lvars.POWER, SimVarValueType.Bool, 1);\nseed(settings.lvars.VOLUME, SimVarValueType.Number, 2);'))).toEqual([
				['read', 'L:KLN90B_Power', 'Bool', 'direct', false], ['write', 'L:KLN90B_Power', 'Bool', 'direct', false],
				['read', 'L:KLN90B_Volume', 'Number', 'direct', false], ['write', 'L:KLN90B_Volume', 'Number', 'direct', false],
			]);
			expect(brief(seeded('seed(settings.lvars.POWER, SimVarValueType.Bool, 1);', 'export function seed(n, u) { return SimVar.GetSimVarValue(n, u); }')))
				.toEqual([['read', 'L:KLN90B_Power', 'Bool', 'direct', false]]);
		});

		it('still reads a name of its own in it', () => {
			const own = SEED.replace('return current', "SimVar.GetSimVarValue('OWN', SimVarValueType.Bool); return current");
			expect(brief(seeded('seed(settings.lvars.POWER, SimVarValueType.Bool, 1);', own))).toContainEqual(['read', 'OWN', 'Bool', 'direct', false]);
		});

		it('stops when it is passed on or renamed, never called, gone, or no longer hands its name and type through', () => {
			const call = 'seed(settings.lvars.POWER, SimVarValueType.Bool, 1);';
			expect(() => seeded(`${call}\nconst other = seed;`)).toThrow(/unit\/A.ts:2: seed is used in a form/);
			expect(() => seeded(`import {seed as other} from "../core/seed";\n${call}`)).toThrow(/unit\/A.ts:1: seed is used in a form/);
			expect(() => seeded('')).toThrow(/seed of core\/seed.ts is never called/);
			expect(() => seeded(call, 'export const x = 1;')).toThrow(/core\/seed.ts: no function seed found/);
			expect(() => seeded(call, 'export function seed(n, u) { return 1; }')).toThrow(/seed neither reads nor writes/);
			expect(() => seeded(call, 'export function seed(n, u) { return SimVar.GetSimVarValue(n, "number"); }')).toThrow(/core\/seed.ts:1: the name n is in a form/);
			expect(() => seeded(call, 'export function seed(n, u) { return SimVar.GetSimVarValue(u, n); }')).toThrow(/core\/seed.ts:1: the value type n is/);
		});
	});

	it('does not see comments, the pass-through of a port or a write that is none of a port', () => {
		expect(sitesOf(`
			//SimVar.SetSimVarValue('GPS A', SimVarValueType.Bool, false);
			/* this.interconnect.sim.write('GPS B', SimVarValueType.Bool, true); */
			this.write(true); store.read().then(x => x); this.store.write(key, fac); buffer.read(offset, length);
			Coherent.trigger('FOCUS', 'x'); const read = store.read.bind(store);`)).toEqual([]);
	});

	it('reads a direct call in the file of the ports that passes nothing through', () => {
		const extra = `${INTERCONNECT}\nclass B { public write(a: string): void { SimVar.SetSimVarValue('GPS NEW', SimVarValueType.Bool, a); } }`;
		expect(sitesOfFiles({'unit/Interconnect.ts': extra}).map((s: any) => s.name)).toEqual(['GPS NEW']);
	});

	it.each([
		[`foo.write('X', SimVarValueType.Bool, true);`, /unit\/A.ts:1: the port foo is in a form/],
		[`this.interconnect.bogus.write('X', SimVarValueType.Bool, true);`, /the port this.interconnect.bogus is in a form/],
		[`this.interconnect.hidden.read('X', SimVarValueType.Bool);`, /the port this.interconnect.hidden is in a form/],
		[`interconnect.sim.write('X', SimVarValueType.Bool, true);`, /the port interconnect.sim is in a form/],
		[`let p = this.interconnect.sim; p.write('X', SimVarValueType.Bool, true);`, /p is no constant/],
		[`this.interconnect.sim.write('X', SimVarValueType.Bool);`, /2 arguments, 3 expected/],
		[`this.ports.power.read('X');`, /1 arguments, 2 expected/],
		[`this.interconnect.gps(this.interconnect.gps(this.interconnect.sim)).write('X', SimVarValueType.Bool, 1);`, /already gated/],
		[`this.interconnect.gps(foo).write('X', SimVarValueType.Bool, 1);`, /the port foo is in a form/],
		[`SimVar.SetSimVarValue(name, SimVarValueType.Bool, true);`, /unit\/A.ts:1: the name name is in a form/],
		[`SimVar.SetSimVarValue(on ? 'A' : name, SimVarValueType.Bool, true);`, /the name name is in a form/],
		['SimVar.GetSimVarValue(`A${a.b}`, SimVarValueType.Bool);', /no plain identifier/],
		['out.write(name, type, value);', /unit\/A.ts:1: the port out is in a form/],
		['const rd = (p: InputPort, n: string, t: SimVarValueType) => p.read(n, t);', /unit\/A.ts:1: InputPort is used in a form/],
		['class H { wr(p: OutputPort) {} }', /OutputPort is used in a form/],
		[`foo.write(...args);`, /the port foo is in a form/],
		[`other.gps(this.interconnect.sim).write('X', 'Bool', true);`, /the port other.gps\(.* is in a form/],
		['class P { write(simVar: string) { SimVar.SetSimVarValue(simVar, SimVarValueType.Bool, 1); } }', /the name simVar is in a form/],
		[`SimVar.GetSimVarValue('X', type);`, /the value type type is neither/],
		[`Other.SetSimVarValue('X', SimVarValueType.Bool, true);`, /no call of SimVar/],
		[`SimVar.GetSimVarValue('K:GPS_OBS_ON', SimVarValueType.Bool);`, /is read/],
		[`SimVar.SetSimVarValue('L:KLN90B_Other', SimVarValueType.Bool, 1);`, /L:KLN90B_Other is an LVar that unit\/LVars.ts does not declare/],
	])('stops at a site in a form it does not know: %s', (text, message) => {
		expect(() => sitesOf(text)).toThrow(message);
	});

	it.each([
		[`SimVar.SetSimVarValueFast('X', SimVarValueType.Bool, 1);`, /SetSimVarValueFast/],
		[`Foo.GetGameVarValue('X', 'Bool');`, /GetGameVarValue/],
		[`keyEventManager.triggerKey('GPS_OBS_ON', 1);`, /triggerKey/],
		[`const get = SimVar.GetSimVarValue;`, /SimVar is used in a form/],
		[`SimVar.Register('X');`, /SimVar is used in a form/],
		[`foo(window.SimVar);`, /SimVar is used in a form/],
		[`Coherent.call('TRIGGER_KEY_EVENT', 'GPS_OBS_ON', 1);`, /Coherent is used in a form/],
		[`Coherent.call(name);`, /Coherent is used in a form/],
		[`const c = Coherent;`, /Coherent is used in a form/],
		[`Simplane.getAltitude();`, /Simplane is used in a form/],
		[`GameVar.x;`, /GameVar is used in a form/],
		[`RegisterViewListener('JS_LISTENER_KEYEVENT');`, /RegisterViewListener is used in a form/],
		[`const e = 'K:GPS_OBS_ON';`, /"K:GPS_OBS_ON" is an LVar or a K event/],
		['const e = `K:GPS_${n}`;', /"K:GPS_" is an LVar or a K event/],
		['const e = `${a} (>L:X, bool)`;', /is an LVar or a K event/],
		['const e = `${a} (>L:X${b}, bool)`;', /is an LVar or a K event/],
		[`const e = "L:KLN90B_Power";`, /unit\/A.ts:1: "L:KLN90B_Power" is an LVar/],
		[`import {Loader, Direct} from "@microsoft/msfs-sdk";`, /unit\/A.ts:1: Direct of the SDK reads or writes SimVars itself/],
		[`import {Indirect as I} from "@microsoft/msfs-sdk";`, /Indirect of the SDK/],
		[`import {Furthest} from "@microsoft/msfs-sdk";`, /Furthest of the SDK/],
		[`import {sendsKey} from "@microsoft/msfs-sdk";`, /sendsKey of the SDK/],
		[`import * as sdk from "@microsoft/msfs-sdk";`, /imported as a whole/],
	])('stops at another way to a name: %s', (text, message) => {
		expect(() => sitesOf(text)).toThrow(message);
	});

	it.each([
		[`const f = this.interconnect.sim.write;`, /this.interconnect.sim.write is used in a form/],
		[`const p = this.interconnect.sim; foo(p.write.bind(p));`, /p.write is used in a form/],
		[`const {sim} = this.interconnect; sim.write('X', SimVarValueType.Bool, 1);`, /the port sim is in a form/],
		[`this.interconnect["sim"].write('X', SimVarValueType.Bool, 1);`, /the port this.interconnect\["sim"\] is in a form/],
		[`this.out = this.interconnect.sim; this.out.write('X', 'Bool', 1);`, /the port this.out is in a form/],
	])('stops where a port that travels is used: %s', (text, message) => {
		expect(() => sitesOf(text)).toThrow(message);
	});

	it.each([
		[`SimVar.GetSimVarValue(this.lvars.NONE, SimVarValueType.Bool);`, /this.lvars.NONE is no LVar of/],
		[`const names = this.lvars; SimVar.GetSimVarValue(names.POWER, SimVarValueType.Bool);`, /the name names.POWER is in a form/],
		[`const {POWER} = this.lvars; SimVar.GetSimVarValue(POWER, SimVarValueType.Bool);`, /the name POWER is in a form/],
		[`SimVar.GetSimVarValue(this.lvars["POWER"], SimVarValueType.Bool);`, /the name this.lvars\["POWER"\] is in a form/],
		[`import {DEFAULT_LVARS} from "./LVars"; SimVar.GetSimVarValue(DEFAULT_LVARS.POWER, SimVarValueType.Bool);`, /the name DEFAULT_LVARS.POWER is in a form/],
		[`const o = {powerLVar: this.lvars.POWER};`, /L:KLN90B_Power is passed on as powerLVar, which no site/],
		[`const o = {x: this.lvars.POWER};\nconst p = {x: this.lvars.MODE};`, /unit\/A.ts:2: the option x passes on L:KLN90B_Mode, and L:KLN90B_Power at unit\/A.ts:1/],
	])('stops at an LVar in a form it does not know: %s', (text, message) => {
		expect(() => sitesOf(text)).toThrow(message);
	});

	it('lets an SDK class pass that only a comment says reads a SimVar, and one that is known', () => {
		expect(sitesOf('import {Harmless, Loader, SimVarValueType} from "@microsoft/msfs-sdk";')).toEqual([]);
	});

	it('stops when it finds no class in the SDK', () => {
		expect(() => sitesOf('', {sdk: {file: 'unit/A.ts', known: {}}})).toThrow(/no class found/);
	});

	it('scans a function of the name of the LVars\' in another file', () => {
		expect(sitesOf(`function lvarNames() { return SimVar.GetSimVarValue('X', 'Bool'); }`).map((s: any) => s.name)).toEqual(['X']);
	});

	it('takes only the read and write of a port for a pass-through', () => {
		const other = `${INTERCONNECT}\nclass B { public send(simVar: string): void { SimVar.SetSimVarValue(simVar, 'Bool', 1); } }`;
		expect(() => sitesOfFiles({'unit/Interconnect.ts': other})).toThrow(/the name simVar is in a form/);
	});

	it('stops at a name of panel.xml that no site reads', () => {
		expect(() => sitesOf('', {dynamicNames: {'this.settings.gone': 'Input.Gone'}})).toThrow(/No site reads the name this.settings.gone.*Input.Gone/);
	});
});

describe('summarizeSites', () => {
	const site = (access: string, name: string, more = {}): any => ({
		access, name, kind: name.startsWith('L:') ? 'lvar' : name.startsWith('K:') ? 'kevent' : 'simvar',
		valueType: 'Bool', port: 'direct', gated: false, receiver: false, dynamic: false, ...more,
	});

	it('decides the direction of an LVar from its sites, one entry in the order of the declarations', () => {
		expect(summarizeSites([
			site('read', 'L:KLN90B_Mode', {valueType: 'Enum'}),
			site('write', 'L:KLN90B_Volume', {port: 'sim'}), site('read', 'L:KLN90B_Volume', {valueType: 'Number'}),
			site('write', 'L:KLN90B_Power'), site('write', 'L:KLN90B_Power'),
		], LVARS).lvars).toEqual([
			{name: 'L:KLN90B_Power', direction: 'written', valueTypes: ['Bool'], writeVia: [{port: 'direct', gated: false}], readVia: [], deprecated: false},
			{name: 'L:KLN90B_Mode', direction: 'read', valueTypes: ['Enum'], writeVia: [], readVia: ['direct'], deprecated: true},
			{name: 'L:KLN90B_Volume', direction: 'both', valueTypes: ['Bool', 'Number'], writeVia: [{port: 'sim', gated: false}], readVia: ['direct'], deprecated: false},
		]);
	});

	it('stops at an LVar the unit never writes or reads', () => {
		expect(() => summarizeSites([site('write', 'L:KLN90B_Power')], LVARS)).toThrow(/L:KLN90B_Mode is declared, but/);
	});

	it('lists a written name once with every way it is written, sorted, and K events apart', () => {
		const lists = summarizeSites([
			site('write', 'GPS B', {port: 'sim', gated: true}), site('write', 'GPS B', {port: 'sim'}), site('write', 'GPS B', {port: 'sim'}),
			site('write', 'GPS A', {port: 'nav', gated: true}), site('write', 'K:X', {gated: true}),
		], []);
		expect(lists.simVarsWritten).toEqual([
			{name: 'GPS A', valueTypes: ['Bool'], writeVia: [{port: 'nav', gated: true}]},
			{name: 'GPS B', valueTypes: ['Bool'], writeVia: [{port: 'sim', gated: false}, {port: 'sim', gated: true}]},
		]);
		expect(lists.kEvents).toEqual([{name: 'K:X', valueTypes: ['Bool'], writeVia: [{port: 'direct', gated: true}]}]);
		expect(lists.simVarsRead).toEqual([]);
	});

	it('gives a read name the source of its reads outside the receiver, and marks a dynamic one', () => {
		const sourceOf = (...sites: any[]) => summarizeSites(sites, []).simVarsRead[0].source;
		const receiver = site('read', 'T', {receiver: true});
		expect(sourceOf(receiver)).toBe('receiver');
		expect(sourceOf(receiver, site('read', 'T'))).toBe('direct');
		expect(sourceOf(site('read', 'T'), site('read', 'T', {port: 'power'}))).toBe('interface');
		expect(summarizeSites([site('read', '<Key>', {port: 'power', dynamic: true}), site('read', 'T', {port: 'rs232In'})], []).simVarsRead).toEqual([
			{name: '<Key>', valueTypes: ['Bool'], readVia: ['power'], source: 'interface', dynamic: true},
			{name: 'T', valueTypes: ['Bool'], readVia: ['rs232In'], source: 'interface'},
		]);
	});
});
