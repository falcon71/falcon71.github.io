/** What this site gives to the plain lists of names of the aircraft developer pages (@shared/lib/developerNames.ts). */

/** Where the panel.xml keys are described. */
export const PANEL_XML_PAGE = '/kln90b/developers/panel-xml/';

/**
 * The SimVars written through a gated and an ungated port, each with the answer to "does Output.WriteGPSSimVars silence it?".
 * - `GPS OVERRIDDEN`: its only `true` write goes through the gated port (Sensors.ts:1049, from NavCalculator.ts:878); the
 *   ungated write in SimVarSync is only a `false` release when the key is switched off at runtime. So the key silences it.
 */
export const PARTLY_GATED: Record<string, boolean> = { 'GPS OVERRIDDEN': true };

/**
 * The SimVars the generated list has and the unit never reads:
 * - `GROUND VELOCITY`: only ExactMeasurement (GpsMeasurement.ts) reads it; the unit in the simulator uses
 *   SimulatedMeasurement (KLN90BPlatform.ts).
 */
export const NEVER_READ: string[] = ['GROUND VELOCITY'];
