import {describe, expect, it} from 'vitest';
// @ts-ignore: plain ES module without declarations
import {EXCLUDED_PANEL_KEYS, extractPanelKeys, FUTURE_EXCLUDED_PANEL_KEYS} from '../lib/panelKeys.mjs';

const SOURCE = (body: string, extra = '') => `
export const DEFAULT_HEADING_SIMVAR = 'PLANE HEADING DEGREES GYRO';
export const enum FuelUnit { GAL = "GAL", LB = "LB" }
export const enum DataInterface { ARINC429 = "ARINC429", RS232 = "RS232" }
const OBS_DEVICES = [0, 1, 2] as const;
const FUEL_UNITS = [FuelUnit.GAL, FuelUnit.LB] as const;
const DATA_INTERFACES = [DataInterface.ARINC429, DataInterface.RS232] as const;
${extra}
export class KLN90BPlaneSettingsParser {
    public parsePlaneSettings(xmlConfig: Document) {
        const instrumentsTag = this.getKLNInstrumentsTag(xmlConfig);
        const options = {
            ${body}
        };
        return options;
    }
}
`;

const BODY = `
            takeHomeMode: this.getBoolean(instrumentsTag, "TakeHomeMode", false),
            basePath: this.getString(instrumentsTag, "BasePath", 'html_ui/Pages'),
            vfrOnly: this.getBoolean(instrumentsTag, "VFROnly", false),
            //altimeterInterfaced: this.getBoolean(instrumentsTag, "Input.Commented", true),
            input: {
                obsSource: this.getChoice(instrumentsTag, "Input.ObsSource", OBS_DEVICES, 1),
                headingInput: this.getHeadingSimVar(instrumentsTag, "Input.HeadingInput"),
                unit: this.getChoice(instrumentsTag, "Input.Unit", FUEL_UNITS, FuelUnit.LB),
                interface: this.getChoice(instrumentsTag, "Input.Interface", DATA_INTERFACES, DataInterface.RS232),
            },
`;

const SAMPLE = `<PlaneHTMLConfig>
    <Instrument>
        <Name>KLN90B</Name>
        <VFROnly>false</VFROnly> <!-- <Hidden>true</Hidden> -->
        <Input>
            <ObsSource>1</ObsSource>
            <HeadingInput>false</HeadingInput>
            <Unit>LB</Unit>
            <Interface>RS232</Interface>
        </Input>
    </Instrument>
</PlaneHTMLConfig>`;

describe('extractPanelKeys', () => {
	it('reads path, kind, values and default of each key in source order, without the excluded ones', () => {
		expect(extractPanelKeys(SOURCE(BODY), SAMPLE)).toEqual([
			{path: 'BasePath', kind: 'string', values: [], default: 'html_ui/Pages', inSample: false},
			{path: 'VFROnly', kind: 'boolean', values: ['true', 'false'], default: 'false', inSample: true},
			{path: 'Input.ObsSource', kind: 'choice', values: ['0', '1', '2'], default: '1', inSample: true},
			{path: 'Input.HeadingInput', kind: 'boolean-or-simvar', values: ['true', 'false', 'a SimVar name'], default: 'false',
				trueSimVar: 'PLANE HEADING DEGREES GYRO', inSample: true},
			{path: 'Input.Unit', kind: 'choice', values: ['GAL', 'LB'], default: 'LB', inSample: true},
			{path: 'Input.Interface', kind: 'choice', values: ['ARINC429', 'RS232'], default: 'RS232', inSample: true},
		]);
	});

	it('leaves out TakeHomeMode and the debug mode by name', () => {
		expect(EXCLUDED_PANEL_KEYS).toEqual(['TakeHomeMode', 'DebugMode']);
		const body = BODY + '            debug: this.getBoolean(instrumentsTag, "DebugMode", false),';
		const paths = extractPanelKeys(SOURCE(body), SAMPLE).map((k: any) => k.path);
		expect(paths.includes('DebugMode')).toBe(false);
		expect(paths.includes('TakeHomeMode')).toBe(false);
	});

	it('does not catch a commented-out call', () => {
		expect(extractPanelKeys(SOURCE(BODY), SAMPLE).map((k: any) => k.path).includes('Input.Commented')).toBe(false);
	});

	it('stops at any other new key in a form it does not know', () => {
		const method = (call: string) => BODY + `            x: ${call},`;
		expect(() => extractPanelKeys(SOURCE(method('this.getInteger(instrumentsTag, "Input.New", 3)')), SAMPLE)).toThrow(/this.getInteger/);
		expect(() => extractPanelKeys(SOURCE(method('this.getBoolean(instrumentsTag, key, true)')), SAMPLE)).toThrow(/no string literal/);
		expect(() => extractPanelKeys(SOURCE(method('this.getBoolean(instrumentsTag, "Input.New", someDefault)')), SAMPLE)).toThrow(/no boolean literal/);
		expect(() => extractPanelKeys(SOURCE(method('this.getChoice(instrumentsTag, "Input.New", UNKNOWN, 1)')), SAMPLE)).toThrow(/no module constant/);
		expect(() => extractPanelKeys(SOURCE(method('this.getChoice(instrumentsTag, "Input.New", OBS_DEVICES, 7)')), SAMPLE)).toThrow(/not one of its values/);
		expect(() => extractPanelKeys(SOURCE(method('this.getBoolean(instrumentsTag, "Input.New")')), SAMPLE)).toThrow(/3 expected/);
	});

	it('stops at a key read in a form that is no getter call on instrumentsTag', () => {
		const more = (code: string) => BODY + `            x: ${code},`;
		expect(() => extractPanelKeys(SOURCE(more('this.getBoolean(inputTag, "Input.Other", true)')), SAMPLE)).toThrow(/reads a key in a form/);
		expect(() => extractPanelKeys(SOURCE(more('instrumentsTag.getElementsByTagName("Raw")')), SAMPLE)).toThrow(/reads a key in a form/);
		expect(() => extractPanelKeys(SOURCE(more('this.getText(instrumentsTag, "Raw")')), SAMPLE)).toThrow(/this.getText/);
		expect(() => extractPanelKeys(SOURCE(more('other.getString(instrumentsTag, "Raw", "")')), SAMPLE)).toThrow(/other.getString/);
	});

	it('stops at an entry of the exclusion list that the parser does not read, except the debug mode', () => {
		const withoutTakeHome = BODY.replace('takeHomeMode: this.getBoolean(instrumentsTag, "TakeHomeMode", false),', '');
		expect(() => extractPanelKeys(SOURCE(withoutTakeHome), SAMPLE)).toThrow(/exclusion list names TakeHomeMode/);
		expect(FUTURE_EXCLUDED_PANEL_KEYS).toEqual(['DebugMode']);
	});

	it('stops at a key read twice', () => {
		const body = BODY + '            again: this.getBoolean(instrumentsTag, "VFROnly", true),';
		expect(() => extractPanelKeys(SOURCE(body), SAMPLE)).toThrow(/VFROnly is read twice/);
	});

	it('stops when the sample shows a key the parser does not read', () => {
		const sample = SAMPLE.replace('<Unit>LB</Unit>', '<Unit>LB</Unit><Extra>1</Extra>');
		expect(() => extractPanelKeys(SOURCE(BODY), sample)).toThrow(/Input.Extra is shown in the sample/);
	});

	it('does not read a key from a comment of the sample', () => {
		const paths = extractPanelKeys(SOURCE(BODY), SAMPLE).map((k: any) => k.path);
		expect(paths).toEqual(['BasePath', 'VFROnly', 'Input.ObsSource', 'Input.HeadingInput', 'Input.Unit', 'Input.Interface']);
	});

	it('reads the old form, where the type of the default is the type of the key', () => {
		const body = `
            t: this.getOption(instrumentsTag, "TakeHomeMode", false),
            a: this.getOption(instrumentsTag, "VFROnly", false),
            b: this.getOption(instrumentsTag, "Input.ObsSource", 1),
            c: this.getOption(instrumentsTag, "Input.Name", "x"),
            d: this.getOption(instrumentsTag, "Input.Unit", FuelUnit.GAL),
        `;
		const sample = '<Instrument><VFROnly>false</VFROnly></Instrument>';
		expect(extractPanelKeys(SOURCE(body), sample)).toEqual([
			{path: 'VFROnly', kind: 'boolean', values: ['true', 'false'], default: 'false', inSample: true},
			{path: 'Input.ObsSource', kind: 'number', values: [], default: '1', inSample: false},
			{path: 'Input.Name', kind: 'string', values: [], default: 'x', inSample: false},
			{path: 'Input.Unit', kind: 'choice', values: ['GAL', 'LB'], default: 'GAL', inSample: false},
		]);
	});

	it('stops when the parser method or the constant of the heading SimVar is missing', () => {
		expect(() => extractPanelKeys('export class Other {}', SAMPLE)).toThrow(/no method/);
		expect(() => extractPanelKeys(SOURCE(BODY).replace('DEFAULT_HEADING_SIMVAR', 'RENAMED'), SAMPLE)).toThrow(/DEFAULT_HEADING_SIMVAR/);
	});
});
