// What the screens of the fuel and air data pages of OTH share: the installations, a light single and a light twin that
// fly the stored flight plan from KPDX to KSEA, halfway between them.
import {setting, wait, type HeadlessUnit, type ScreenDescription} from '../../generator/api.ts';
import {coreSimEnv} from '../../../vendor/kln89/klncore/testing/sim/install';
import {BOOT as KPDX_KSEA, fly} from './kpdx-ksea.ts';

const panel = (input: string) =>
	`<PlaneHTMLConfig><Instrument><Name>KLN89</Name><Input>${input}</Input></Instrument></PlaneHTMLConfig>`;

const fuelComputer = (more = '') =>
	`<FuelComputer><IsInterfaced>true</IsInterfaced><Unit>GAL</Unit><Type>Avgas</Type>${more}</FuelComputer>`;
const AIR_DATA_SYSTEM = '<Airdata><IsInterfaced>true</IsInterfaced></Airdata>';

/** A fuel management system in gallons that sends the fuel on board and the fuel used */
export const FUEL_XML = panel(fuelComputer());
/** A fuel management system in gallons; the aircraft does not send the fuel on board */
export const FOB_ENTERED_XML = panel(fuelComputer('<FOBTransmitted>false</FOBTransmitted>'));
/** A fuel management system, an air data system and a heading input */
export const BOTH_XML = panel(`${fuelComputer()}${AIR_DATA_SYSTEM}<HeadingInput>true</HeadingInput>`);
/** A fuel management system and an air data system without a heading input */
export const BOTH_NO_HEADING_XML = panel(fuelComputer() + AIR_DATA_SYSTEM);
/** An air data system and a heading input, no fuel management system */
export const AIR_DATA_XML = panel(`${AIR_DATA_SYSTEM}<HeadingInput>true</HeadingInput>`);

/** A light single: 54 gal on board (6 lb per gallon), 10 gal/hr, 22 gal used since start */
export const SINGLE_VARS = [
	{name: 'NUMBER OF ENGINES', unit: 'number', value: 1},
	{name: 'FUEL TOTAL QUANTITY WEIGHT EX1', unit: 'pounds', value: 324},
	{name: 'ENG FUEL FLOW PPH:1', unit: 'pounds per hour', value: 60},
	{name: 'GENERAL ENG FUEL USED SINCE START:1', unit: 'pounds', value: 132},
];

/** A light twin: 126 gal on board, 15 and 14 gal/hr, 17 and 16 gal used since start */
export const TWIN_VARS = [
	{name: 'NUMBER OF ENGINES', unit: 'number', value: 2},
	{name: 'FUEL TOTAL QUANTITY WEIGHT EX1', unit: 'pounds', value: 756},
	{name: 'ENG FUEL FLOW PPH:1', unit: 'pounds per hour', value: 90},
	{name: 'ENG FUEL FLOW PPH:2', unit: 'pounds per hour', value: 84},
	{name: 'GENERAL ENG FUEL USED SINCE START:1', unit: 'pounds', value: 102},
	{name: 'GENERAL ENG FUEL USED SINCE START:2', unit: 'pounds', value: 96},
];

/** A boot on the leg to KSEA with the installation `panelXml` and a fuel reserve of 5 gal */
export function boot(panelXml: string, simVars: NonNullable<ScreenDescription['boot']>['simVars'] = SINGLE_VARS)
	: NonNullable<ScreenDescription['boot']> {
	return {...KPDX_KSEA, panelXml, simVars, storage: {...KPDX_KSEA.storage, [setting('fuelReserve')]: 5}};
}

/**
 * Flies the leg to KSEA with the air data system sending: a true airspeed of 135 kt, Mach 0.20, 14 °C static and 16 °C
 * total air temperature and a magnetic heading of 340°. flyAircraft writes the airspeed and the heading from the track
 * at every step, so these are written again after it.
 */
export async function flyWithAirData(u: HeadlessUnit): Promise<void> {
	await fly(u);
	const sim = coreSimEnv().sim;
	const write = () => {
		sim.set('AIRSPEED TRUE', 'knots', 135);
		sim.set('AIRSPEED MACH', 'mach', 0.2);
		sim.set('AMBIENT TEMPERATURE', 'celsius', 14);
		sim.set('TOTAL AIR TEMPERATURE', 'celsius', 16);
		sim.set('PLANE HEADING DEGREES GYRO', 'degrees', 340);
	};
	write();
	setInterval(write, 250);
	await wait(3000);
}
