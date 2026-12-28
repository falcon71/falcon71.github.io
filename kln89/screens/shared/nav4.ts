// What the screens of NAV 4 share: the state of the unit with a map, the way to the page and the fields that every screen
// of the map has.
import {CALC_TICK, setting, type FieldDef, type HeadlessUnit, type ScreenDescription} from '../../generator/api.ts';
import {BOOT} from './kpdx-ksea.ts';

/** `boot` with settings of the unit, stored as an earlier session left them */
export function nav4Boot(
	settings: Record<string, unknown> = {}, boot: NonNullable<ScreenDescription['boot']> = BOOT,
): NonNullable<ScreenDescription['boot']> {
	const storage: Record<string, unknown> = {...(boot.storage ?? {})};
	for (const [key, value] of Object.entries(settings)) storage[setting(key)] = value;
	return {...boot, storage};
}

/** From NAV 1 to NAV 4, and two calculation ticks for the map */
export async function showNav4(u: HeadlessUnit): Promise<void> {
	u.panel.inner(3);
	await u.ticks(2 * CALC_TICK);
}

/** The field in the last line of the status column, which stands where the page identification stands on other pages */
export const BOTTOM: FieldDef = {id: 'bottom', find: {area: 'S', row: 3}};
/** The range scale at the lower left of the map */
export const RANGE: FieldDef = {id: 'range', find: {re: /AUTO|\d+/, area: 'M', row: 3}};
/** `Menu?` above the range scale, while the cursor is on */
export const MENU_PROMPT: FieldDef = {id: 'menu', find: {re: /Menu\?/, area: 'M', row: 2}};

/** The squares and identifiers of the waypoints of FPL 0 */
export function waypointsField(idents: string): FieldDef {
	return {
		id: 'waypoints',
		find: [{map: true, draw: /^icon \u25A0 /, many: true}, {map: true, draw: new RegExp(`^label (${idents}) `), many: true}],
	};
}

export const AIRCRAFT: FieldDef = {id: 'aircraft', find: {map: true, draw: /^icon [\u25C6\u2708] /}};
