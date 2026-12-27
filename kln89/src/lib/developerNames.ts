/** What this site gives to the plain lists of names of the aircraft developer pages (@shared/lib/developerNames.ts). */

/** Where the panel.xml keys are described. */
export const PANEL_XML_PAGE = '/kln89/developers/panel-xml/';

/**
 * The SimVars written through a gated and an ungated port, each with the answer to "does Output.WriteGPSSimVars silence it?".
 * - `GPS OVERRIDDEN`: the ungated write (SimVarSync.setWriteGpsSimVars) runs only when the key is switched at runtime and
 *   writes its new value: `true` when it is switched on, a `false` release when it is switched off. So the key silences it.
 */
export const PARTLY_GATED: Record<string, boolean> = { 'GPS OVERRIDDEN': true };

/**
 * The SimVars the generated list has and the unit never reads:
 * - `GROUND VELOCITY`: only ExactMeasurement (klncore/src/gps/GpsMeasurement.ts) reads it; the unit in the simulator uses
 *   SimulatedMeasurement (KLN89BPlatform.ts).
 * - `PLANE ALT ABOVE GROUND`: read only during a jamming or spoofing failure, and the unit has no failures.
 */
export const NEVER_READ: string[] = ['GROUND VELOCITY', 'PLANE ALT ABOVE GROUND'];
