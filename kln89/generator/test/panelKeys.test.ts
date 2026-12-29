import {describe, expect, it} from 'vitest';
// @ts-ignore: plain ES module without declarations
import {checkNoOtherReader, extractPanelKeys} from '../lib/panelKeys.mjs';
// @ts-ignore: plain ES module without declarations
import {createProject} from '../lib/project.mjs';
// @ts-ignore: plain ES module without declarations
import {memorySource} from '../lib/source.mjs';

const HELPERS = `
    private getName(key: string, defaultValue: string): string {
        const text = this.reader.getText(key)?.trim();
        if (text === undefined) { return defaultValue; }
        return NAME_PATTERN.test(text) ? text : this.reader.reject(key, text, "a name", defaultValue);
    }
    private getHeadingSimVar(key: string): string | null {
        const text = this.reader.getText(key)?.trim();
        if (text === undefined) { return null; }
        switch (text) {
            case "true":
                return HEADING_SIMVAR;
            case "false":
                return null;
        }
        return text;
    }
    private getNumber(key: string, min: number, max: number, defaultValue: number, whole: boolean = false): number {
        const text = this.reader.getText(key)?.trim();
        if (text === undefined) { return defaultValue; }
        const value = (whole ? /^\\d+$/ : /^\\d+(\\.\\d+)?$/).test(text) ? Number(text) : NaN;
        if (!(value >= min && value <= max)) { return this.reader.reject(key, text, "a number", defaultValue); }
        return value;
    }
    private getFullFuel(key: string): number | null {
        const text = this.reader.getText(key)?.trim();
        if (text === undefined) { return null; }
        const value = /^\\d+$/.test(text) ? Number(text) : NaN;
        if (!(value <= MAX_FULL_FUEL)) { return this.reader.reject(key, text, "a number", null); }
        return value;
    }`;

const source = (settings: string, {before = '', helpers = HELPERS, constants = ''} = {}) => `
import {FuelUnit} from "@core/Fuel";
import {DEFAULT_PREFIX, NAME_PATTERN} from "./Names";
const OBS_DEVICES = [0, 1, 2] as const;
const FUEL_UNITS = [FuelUnit.GAL, FuelUnit.LB] as const;
const DEFAULT_BUS = 'MAIN BUS';
const MAX_VOLTAGE = 33;
const MAX_FULL_FUEL = 9999;
const FUEL_KEYS = ["Unit", "FullFuel"];
const HEADING_SIMVAR = 'PLANE HEADING DEGREES GYRO';
${constants}
export class Parser {
    private reader: PanelXmlReader = new PanelXmlReader(null, NAME);
    public get problems() { return this.reader.problems; }
    public parse(xmlConfig: Document | null) {
        const reader = new PanelXmlReader(xmlConfig, NAME);
        this.reader = reader;
        ${before}
        return {
            ${settings}
        };
    }
${helpers}
}`;

/** The hashes of the helpers above, and of the one method of the reader */
const HELD = {
	Parser: {getName: 'f3bb8944938c', getHeadingSimVar: 'b367476462be', getNumber: '29727c362d58', getFullFuel: '74aafc1d1ef7'},
	PanelXmlReader: {getText: 'b3348feea0c2'},
};
const READER = 'export class PanelXmlReader { getText(key: string) { return this.find(key); } }';
const NAMES = 'export const DEFAULT_PREFIX = "KLN90B_";\nexport const NAME_PATTERN = /^[A-Za-z0-9_]+$/;';
const SAMPLE = '<PlaneHTMLConfig><Instrument><Name>X</Name></Instrument></PlaneHTMLConfig>';
const extract = (text: string, sample = SAMPLE, names = NAMES, reader = READER) => extractPanelKeys(
	createProject(memorySource({
		'unit/Settings.ts': text, 'unit/Names.ts': names, 'core/PanelXmlReader.ts': reader,
		'core/Fuel.ts': 'export const enum FuelUnit { GAL = "GAL", LB = "LB" }',
	}), {'@core/': 'core/'}), sample,
	{file: 'unit/Settings.ts', class: 'Parser', method: 'parse', readerClass: 'PanelXmlReader', readerFile: 'core/PanelXmlReader.ts', sampleFile: 'cfg/panel.xml', held: HELD});
const one = (call: string, more = {}) => extract(source(`x: ${call},`, more));

const FULL = source(`
            prefix: lvarNames(this.getName("LVarPrefix", DEFAULT_PREFIX)),
            input: {
                heading,
                //old: reader.getBoolean("Input.Commented", true),
                obsSource: reader.getChoice("Input.ObsSource", OBS_DEVICES, 1),
                unit: reader.getChoice("Input.Fuel.Unit", FUEL_UNITS, FuelUnit.LB),
                fullFuel: this.getFullFuel("Input.Fuel.FullFuel"),
                bus: reader.getString("Input.Bus", DEFAULT_BUS).trim(),
                alert: this.getNumber("Input.Alert", 0, MAX_VOLTAGE, 10.5),
                delay: this.getNumber("Input.Delay", 1, 99, 15, true),
            },`, {before: `
        const heading = this.getHeadingSimVar("Input.HeadingInput");
        const on = reader.getBoolean("Input.Fuel.IsInterfaced", false);
        if (!on && reader.getText("Input.Bus") !== undefined) { reader.problems.push("a problem"); }
        for (const key of FUEL_KEYS) {
            if (reader.getText(\`Input.Fuel.\${key}\`) !== undefined) { reader.problems.push(\`Input.Fuel.\${key}\`); }
        }`});

const FULL_SAMPLE = `<PlaneHTMLConfig>
    <Instrument>
        <Name>KLN89</Name>
        <LVarPrefix>KLN90B_</LVarPrefix> <!-- a comment -->
        <Input>
            <ObsSource>1</ObsSource>
            <Fuel>
                <IsInterfaced>false</IsInterfaced>
                <!-- only with IsInterfaced
                <Unit>GAL</Unit>
                -->
            </Fuel>
        </Input>
    </Instrument>
</PlaneHTMLConfig>`;

describe('extractPanelKeys', () => {
	it('reads every key once, with values, limits and defaults from the constants', () => {
		expect(extract(FULL, FULL_SAMPLE)).toEqual([
			{path: 'LVarPrefix', kind: 'name', values: [], default: 'KLN90B_', inSample: true},
			{path: 'Input.ObsSource', kind: 'choice', values: ['0', '1', '2'], default: '1', inSample: true},
			{path: 'Input.HeadingInput', kind: 'boolean-or-simvar', values: ['true', 'false', 'a SimVar name'], default: 'false', trueSimVar: 'PLANE HEADING DEGREES GYRO', inSample: false},
			{path: 'Input.Bus', kind: 'string', values: [], default: 'MAIN BUS', inSample: false},
			{path: 'Input.Alert', kind: 'number', values: [], default: '10.5', min: 0, max: 33, inSample: false},
			{path: 'Input.Delay', kind: 'number', values: [], default: '15', min: 1, max: 99, whole: true, inSample: false},
			{path: 'Input.Fuel.IsInterfaced', kind: 'boolean', values: ['true', 'false'], default: 'false', inSample: true},
			{path: 'Input.Fuel.Unit', kind: 'choice', values: ['GAL', 'LB'], default: 'LB', inSample: false},
			{path: 'Input.Fuel.FullFuel', kind: 'number', values: [], default: '', min: 0, max: 9999, whole: true, inSample: false},
		]);
	});

	it('takes the default of a key that must not be empty from the argument after what the text is', () => {
		expect(one('reader.getNonEmptyString("A", "a SimVar", DEFAULT_BUS)')).toEqual([
			{path: 'A', kind: 'string', values: [], default: 'MAIN BUS', inSample: false},
		]);
	});

	it('follows the order of the sample, a key it lacks after the last one with its parent or at the end', () => {
		const text = source(['Other.X', 'In.Air.Baro', 'In.C', 'Late', 'In.Air.On', 'In.B', 'In.A', 'Top', 'In.D']
			.map((path, i) => `k${i}: reader.getBoolean("${path}", true),`).join('\n'));
		const sample = '<Instrument><Name>X</Name><Top>1</Top><In><A>1</A><Air><On>1</On></Air><B>1</B></In></Instrument>';
		expect(extract(text, sample).map((k: any) => k.path)).toEqual(['Top', 'Late', 'In.A', 'In.Air.On', 'In.Air.Baro', 'In.B', 'In.C', 'In.D', 'Other.X']);
	});

	it('stops at a key of the sample the parser does not read', () => {
		const sample = '<PlaneHTMLConfig>\n<Instrument>\n<Name>X</Name>\n<Input>\n<Gone>1</Gone>\n</Input></Instrument></PlaneHTMLConfig>';
		expect(() => extract(FULL, sample)).toThrow(/cfg\/panel.xml:5: Input.Gone is shown in the sample/);
	});

	it.each([
		['reader.getInteger("A", 3)', /unit\/Settings.ts:\d+: reader.getInteger is no getter/],
		['this.getVoltage("A", 3)', /this.getVoltage is no getter/],
		['reader.getBoolean(key, true)', /the key key is no string literal/],
		['reader.getBoolean("A", 1)', /the default of A is no boolean/],
		['reader.getBoolean("A", someDefault)', /the value someDefault is in a form/],
		['reader.getString("A", 3)', /the default of A is no string/],
		['reader.getNonEmptyString("A", "a SimVar", 3)', /the default of A is no string/],
		['reader.getChoice("A", UNKNOWN, 1)', /the choices UNKNOWN are no constant with an array/],
		['reader.getChoice("A", OBS_DEVICES, 7)', /the default 7 of A is not one of its values 0, 1, 2/],
		['this.getNumber("A", 0, limit, 1)', /the value limit is in a form/],
		['this.getNumber("A", 0, 33, 34)', /the default 34 of A is not from 0 to 33/],
	])('stops at a getter in a form it does not know: %s', (call, message) => {
		expect(() => one(call)).toThrow(message);
	});

	it.each(['reader.getString("A", "").trim() || DEFAULT_BUS', 'reader.getString("A", "") ?? "x"', '!reader.getBoolean("A", true)',
		'reader.getBoolean("A", true) ? 1 : 2', '(reader.getString("A", "")).length', 'reader.getString("A", "x") === "x"',
	])('stops when another value takes the place of what a getter returns: %s', (expression) => {
		expect(() => one(expression)).toThrow(/unit\/Settings.ts:\d+: .* makes another value of the key/);
	});

	it.each([
		['reader.getText("A")', /reader.getText\("A"\) reads a key in a form/],
		['reader.getText("A") === "x"', /reads a key in a form/],
		['reader.getText(name) !== undefined', /reads a key in a form/],
		['reader.getText(`A.${key}`) !== undefined', /reads a key in a form/],
		['reader.getText("A") !== undefined', /unit\/Settings.ts:\d+: the parser asks for A, but no getter reads this key/],
		['reader', /reader is used in a form/],
		['other(reader)', /reader is used in a form/],
		['(other = this.reader)', /reader is used in a form/],
		['reader.instrument', /reader is used in a form/],
		['other(xmlConfig)', /xmlConfig is used in a form/],
		['xmlConfig.getElementsByTagName("A")', /xmlConfig is used in a form/],
	])('stops at another way to a key: %s', (expression, message) => {
		expect(() => extract(source(`b: reader.getBoolean("B", true), x: ${expression},`))).toThrow(message);
	});

	it('stops at a key of the dependency loop that no getter reads', () => {
		expect(() => extract(source('unit: reader.getBoolean("F.Unit", true),', {before: 'for (const key of FUEL_KEYS) { if (reader.getText(`F.${key}`) !== undefined) { reader.problems.push(key); } }'})))
			.toThrow(/asks for F.FullFuel, but no getter/);
	});

	it('stops at a dependency check with the variable of another loop', () => {
		expect(() => extract(source('unit: reader.getBoolean("F.Unit", true),', {before: 'for (const other of FUEL_KEYS) { if (reader.getText(`F.${key}`) !== undefined) { reader.problems.push(other); } }'})))
			.toThrow(/reads a key in a form/);
	});

	it('stops at a key read twice, at no key and without the parse method', () => {
		expect(() => extract(source('a: reader.getBoolean("A", true), b: reader.getBoolean("A", true),'))).toThrow(/the key A is read twice/);
		expect(() => extract(source(''))).toThrow(/no panel.xml keys found/);
		expect(() => extract('export class Parser {}')).toThrow(/no method Parser.parse found/);
	});

	it.each([
		['getName', ' ? text :', ' ? text.trim() :'],
		['getHeadingSimVar', 'if (text === undefined) { return null; }', 'if (text === undefined) { return HEADING_SIMVAR; }'],
		['getHeadingSimVar', 'case "false":', 'case "auto":\n            case "false":'],
		['getNumber', 'value <= max)', 'value <= max) || value % 5 !== 0'],
		['getFullFuel', '!(value <= MAX_FULL_FUEL)', '!(value <= MAX_FULL_FUEL) || value === 0'],
	])('stops when %s has changed: %s', (name, from, to) => {
		expect(HELPERS).toContain(from);
		expect(() => one('reader.getBoolean("A", true)', {helpers: HELPERS.replace(from, to)})).toThrow(`${name} has changed`);
	});

	it('stops when a method of the reader has changed', () => {
		expect(() => extract(source('a: reader.getBoolean("A", true),'), SAMPLE, NAMES, READER.replace('find(key)', 'find(key) ?? "x"'))).toThrow(/core\/PanelXmlReader.ts:1: getText has changed/);
	});

	it('stops at a key the parser does not read in a comment of the sample', () => {
		const sample = (name: string) => `<Instrument><Name>X</Name><!-- L:<Prefix>Power, only with\n<${name}>1</${name}> 0 to 9 --></Instrument>`;
		const text = source('a: reader.getBoolean("In.FullFuel", true),');
		expect(extract(text, sample('FullFuel')).map((k: any) => k.inSample)).toEqual([false]);
		expect(() => extract(text, sample('FullFuell'))).toThrow(/cfg\/panel.xml: a comment shows <FullFuell>1<\/FullFuell>/);
	});

	it('stops when a name may hold other characters', () => {
		expect(() => extract(source('x: this.getName("A", "x"),'), SAMPLE, NAMES.replace('0-9_', '0-9_-'))).toThrow(/NAME_PATTERN is .*letters, digits and _/);
	});

	it('stops when the reader is of another class', () => {
		expect(() => extract(source('a: reader.getBoolean("A", true),').replace('const reader = new PanelXmlReader(', 'const reader = new OtherReader(')))
			.toThrow(/(reader|xmlConfig) is used in a form/);
	});

	it('stops at another method of the parser that reads a key', () => {
		expect(() => one('reader.getBoolean("A", true)', {helpers: `${HELPERS}\n    public late() { return this.reader.getBoolean("Late", true); }`}))
			.toThrow(/getBoolean\("Late", true\) reads a key outside parse/);
	});
});

describe('checkNoOtherReader', () => {
	const check = (text: string) => {
		const project = createProject(memorySource({'unit/A.ts': text}));
		checkNoOtherReader(project, [project.file('unit/A.ts')], {file: 'unit/Settings.ts', readerClass: 'PanelXmlReader', readerFile: 'core/PanelXmlReader.ts', document: 'xmlConfig'});
	};

	it('lets the document be handed on and stops when another file looks into it', () => {
		expect(check('this.core.init(this.xmlConfig); parser.parse(xmlConfig);')).toBeUndefined();
		expect(() => check('\nnew PanelXmlReader(x, "A").getText("B");')).toThrow(/unit\/A.ts:2: PanelXmlReader is used outside unit\/Settings.ts/);
		expect(() => check('this.xmlConfig!.querySelector("A");')).toThrow(/xmlConfig is used outside/);
		expect(() => check('const doc = this.xmlConfig;')).toThrow(/xmlConfig is used outside/);
		expect(() => check('this.instrumentXmlConfig.querySelector("A");')).toThrow(/instrumentXmlConfig is used outside/);
		expect(() => check('doc.getElementsByTagName("A");')).toThrow(/getElementsByTagName is used outside/);
	});
});
