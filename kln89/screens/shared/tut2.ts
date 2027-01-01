// The state of the unit that the screens of tutorial flight 2 share: on the ground at KYKM, with FPL 0 holding the en
// route waypoints of the flight. The pilot loads the departure, the arrival and the approach on top of it in that order;
// the screens of each step start from the state the steps before it leave.
import {
	ADJUST_COURSE_DELAY, answerMessages, courseDeg, distanceNm, facility, flyAircraft, place, pointFrom, savedFlightplan,
	setting, showPage, wait, type Aircraft, type HeadlessUnit, type ScreenDescription,
} from '../../generator/api.ts';
import {coreSimEnv} from '../../../vendor/kln89/klncore/testing/sim/install';
import {typeIdent} from '../../../vendor/kln89/kln89/test/harness/identEntry';
import {showAirport} from './apt-pages.ts';

/** The en route waypoints of the flight, in the order the pilot enters them into FPL 0. */
const TUT2_ENROUTE = ['KYKM', 'TITON', 'CADED', 'CHINS', 'KBFI'];

const KYKM = place('KYKM');
const YKM = place('YKM');
const TITON = place('TITON');
const CHINS = place('CHINS');
const RADDY = place('RADDY');

/** The harness's unit is approved for approaches, which gives it APT 8, and reads the course of the external indicator. */
export const tut2Boot: NonNullable<ScreenDescription['boot']> = {
	position: KYKM,
	storage: savedFlightplan(0, TUT2_ENROUTE.map(facility)),
};

/**
 * The unit at KYKM with FPL 0 empty, the way the tutorial starts: the pilot enters the route by hand
 * (`enterRoute`). The other screens boot with the same FPL 0 stored, which gives the unit the same state.
 */
export const tut2EmptyBoot: NonNullable<ScreenDescription['boot']> = {position: KYKM};

// The aircraft. It is staged, not flown: each step puts it where the tutorial has the pilot do something, and it flies
// straight on from there, so that the unit has a track and a groundspeed

const aircraftOf = new WeakMap<HeadlessUnit, Aircraft>();

/**
 * The aircraft of the unit, parked at KYKM until a step moves it. It is there before the first message: the unit reads the
 * external indicator only while the GPS drives it, which the aircraft of the generator sets.
 */
function tut2Aircraft(u: HeadlessUnit): Aircraft {
	let aircraft = aircraftOf.get(u);
	if (aircraft === undefined) {
		aircraft = flyAircraft({...KYKM, altitudeFt: 1099, groundspeedKt: 0, trackTrue: 0});
		aircraftOf.set(u, aircraft);
	}
	return aircraft;
}

/** Puts the aircraft on the great circle to `to` so that it reaches it after `seconds` with the track `trackTrue`, and waits as long. */
async function flyTo(u: HeadlessUnit, to: {lat: number; lon: number}, trackTrue: number, kt: number, altitudeFt: number, seconds = 5): Promise<void> {
	const from = pointFrom(to, trackTrue + 180, kt * seconds / 3600);
	Object.assign(tut2Aircraft(u), {lat: from.lat, lon: from.lon, trackTrue: courseDeg(from, to), groundspeedKt: kt, altitudeFt});
	await wait(seconds * 1000);
}

/** Waits until the unit has raised the course message, and answers every message as a pilot does. */
async function answerCourse(u: HeadlessUnit): Promise<void> {
	await wait(ADJUST_COURSE_DELAY + 2000);
	await answerMessages(u);
}

/** Turns the outer knob, one display tick a click. */
async function outer(u: HeadlessUnit, clicks: number): Promise<void> {
	for (let i = 0; i < Math.abs(clicks); i++) {
		u.panel.outer(Math.sign(clicks));
		await u.ticks(2);
	}
}

/** Turns the inner knob. All clicks fall into one display tick, so that a long entry does not move the aircraft on. */
async function inner(u: HeadlessUnit, clicks: number): Promise<void> {
	u.panel.inner(clicks);
	await u.ticks(2);
}

async function crsr(u: HeadlessUnit): Promise<void> {
	u.panel.crsr();
	await u.ticks(2);
}

/** ENT on a list or a question of APT 7 and APT 8, which looks the procedure up. */
async function ent(u: HeadlessUnit): Promise<void> {
	u.panel.ent();
	await u.ticks(8);
}

/** Fails when the screen does not show `text`, so that a changed unit cannot leave a screen of another state. */
function expectText(u: HeadlessUnit, text: string, step: string): void {
	const rows = u.screen.text();
	if (!rows.some(row => row.includes(text))) throw new Error(`${step}: the screen does not show "${text}"\n${rows.join('\n')}`);
}

// The ground: the route and the procedures

/** The cell of the row where the identifier of a waypoint starts on the FPL pages. */
const FPL_IDENT_COLUMN = 11;

/** The row of FPL 0 whose waypoint has the cursor, or -1. */
function cursorRow(u: HeadlessUnit): number {
	return u.screen.mask().findIndex(row => /[Uu]/.test(row.charAt(FPL_IDENT_COLUMN)));
}

/** From NAV 1 to FPL 0, the CRSR and the first waypoint typed with the knobs, not entered yet. */
async function enterFirstWaypoint(u: HeadlessUnit): Promise<void> {
	tut2Aircraft(u);
	await outer(u, 1);
	await crsr(u);
	await typeIdent(u, TUT2_ENROUTE[0], cursorRow(u), FPL_IDENT_COLUMN);
}

/**
 * Enters the en route waypoints into the empty FPL 0 the way the tutorial does: the cursor on the blank waypoint
 * position, each identifier, ENT and ENT. FPL 0 becomes active with its second waypoint, and the message Adj Nav Crs to
 * that follows is answered on the external indicator. Ends with FPL 0 and the cursor off.
 */
export async function enterRoute(u: HeadlessUnit): Promise<void> {
	for (const ident of TUT2_ENROUTE) {
		if (ident === TUT2_ENROUTE[0]) await enterFirstWaypoint(u);
		else await typeIdent(u, ident, cursorRow(u), FPL_IDENT_COLUMN);
		u.panel.ent();
		await u.ticks(4);
		u.panel.ent();
		await u.ticks(4);
	}
	await crsr(u);
	await answerCourse(u);
	expectText(u, '5:KBFI', 'enterRoute');
}

/** With FPL 0 stored (tut2Boot): the message of the leg to TITON answered, as `enterRoute` leaves it. */
async function onGround(u: HeadlessUnit): Promise<void> {
	tut2Aircraft(u);
	await answerCourse(u);
}

/** From APT 1 back to the last APT 7 page: two steps counterclockwise past APT 8, or one on a unit without APT 8. */
async function backToApt7(u: HeadlessUnit): Promise<void> {
	await inner(u, -1);
	if (u.screen.text()[3].startsWith('APT 8')) await inner(u, -1);
	if (!/^APT.7/.test(u.screen.text()[3])) throw new Error(`backToApt7: APT 7 not reached\n${u.screen.text().join('\n')}`);
}

/** APT 7 of KYKM, with the cursor on YKM7 in its list of departures. */
export async function cursorOnYkm7(u: HeadlessUnit): Promise<void> {
	await onGround(u);
	// The APT pages share one airport, entered here on APT 1
	await showAirport(u, 'KYKM');
	// KYKM has SIDs only, so APT 7 has one page
	await backToApt7(u);
	// The cursor comes on at the first departure
	await crsr(u);
	await outer(u, 2);
}

/**
 * YKM7 chosen: it has no en route transition, and every runway of it gives the same waypoints, so the unit asks for
 * neither and shows the waypoints of the departure at once, with the cursor on ADD TO FPL 0?.
 */
export async function cursorOnLoadSid(u: HeadlessUnit): Promise<void> {
	await cursorOnYkm7(u);
	await ent(u);
	expectText(u, 'ADD TO FPL 0?', 'cursorOnLoadSid');
}

/**
 * Loads YKM7 into FPL 0 and answers the messages of the load: TITON is both a waypoint of the departure and an en route
 * waypoint (Redundant WPTs In FPL), and the leg to YKM is active now (Adj Nav Crs to). The unit shows FPL 0 then, with
 * the cursor off.
 */
export async function loadSid(u: HeadlessUnit): Promise<void> {
	await cursorOnLoadSid(u);
	await ent(u);
	await answerCourse(u);
	expectText(u, 'YKM7-SID', 'loadSid');
}

/** APT 7 of KBFI at its list of arrivals, with the cursor on CHINS5. */
export async function cursorOnChins5(u: HeadlessUnit): Promise<void> {
	await loadSid(u);
	await showPage(u, 'APT', 1);
	await showAirport(u, 'KBFI');
	// KBFI has departures and arrivals, so APT 7 has two pages. The knob turned back from APT 1 comes to the last of them,
	// the arrivals
	await backToApt7(u);
	// The cursor comes on at the first arrival
	await crsr(u);
	expectText(u, '1 CHINS5', 'cursorOnChins5');
}

/** CHINS5 chosen: its list of transitions, with the cursor on YKM. */
export async function cursorOnYkmTransition(u: HeadlessUnit): Promise<void> {
	await cursorOnChins5(u);
	await ent(u);
	// The cursor comes on at the first transition
	await outer(u, 2);
}

/**
 * YKM chosen: every runway of CHINS5 gives the same waypoints, so the unit asks for none and shows the waypoints of the
 * arrival at once, with the cursor on ADD TO FPL 0?.
 */
export async function cursorOnLoadStar(u: HeadlessUnit): Promise<void> {
	await cursorOnYkmTransition(u);
	await ent(u);
	expectText(u, 'Waypts 1 YKM', 'cursorOnLoadStar');
}

/**
 * Loads CHINS5 with the transition YKM into FPL 0 and answers the message of the load: CHINS is both a waypoint of the
 * arrival and an en route waypoint (Redundant WPTs In FPL). The unit shows FPL 0 then, with the cursor off.
 */
export async function loadStar(u: HeadlessUnit): Promise<void> {
	await cursorOnLoadStar(u);
	await ent(u);
	await answerCourse(u);
	expectText(u, '12:KBFI', 'loadStar');
}

/** APT 8 of KBFI, with the cursor on the RNAV approach to 32L, the only approach in its list. */
export async function cursorOnRnav32l(u: HeadlessUnit): Promise<void> {
	await loadStar(u);
	// The outer knob brings back APT 7 at its first page, the departures; APT 8 follows the arrivals
	await showPage(u, 'APT', 7);
	await inner(u, 2);
	// The cursor comes on at the first approach
	await crsr(u);
	expectText(u, 'RNAV  32L', 'cursorOnRnav32l');
}

/** The approach chosen: its IAFs, with the cursor on HUMPP. */
export async function cursorOnHumpp(u: HeadlessUnit): Promise<void> {
	await cursorOnRnav32l(u);
	await ent(u);
	// The cursor comes on at the first IAF
	await outer(u, 1);
}

/** HUMPP chosen: the waypoints of the approach, with the cursor on ADD TO FPL 0?. */
export async function cursorOnLoadApproach(u: HeadlessUnit): Promise<void> {
	await cursorOnHumpp(u);
	await ent(u);
	expectText(u, '1 HUMPPi', 'cursorOnLoadApproach');
}

/** Loads the approach with the IAF HUMPP into FPL 0. The load raises no message. The unit shows FPL 0, with the cursor off. */
async function loadApproach(u: HeadlessUnit): Promise<void> {
	await cursorOnLoadApproach(u);
	await ent(u);
	await answerCourse(u);
}

// FPL 0 shows each waypoint with its number and a mark of its kind: a colon for an en route waypoint, a full stop for a
// waypoint of a departure or an arrival, a blank for one of an approach
const DUPLICATES = [
	// The arrival's copies of the first waypoints of the approach, from the end of the arrival
	'11.AUBRN', '10.HUMPP',
	// The arrival's YKM, which is also the first waypoint of the departure
	'7.YKM',
	// The en route copies the message Redundant WPTs In FPL points at
	'6:CHINS', '4:TITON',
];

/** FPL 0 once the duplicates are deleted. */
const CLEANED_UP = [
	'KYKM', 'YKM', 'TITON', 'CADED', 'CHINS', 'RADDY', 'HUMPP', 'COVOG', 'AUBRN', 'DUANE', 'RW32L', 'FEVAS', 'GRRAM',
	'LOFAL', 'KBFI',
];

/** The identifiers of FPL 0, without the headers. */
function fplIdents(u: HeadlessUnit): string[] {
	return u.props().memory.flightplans[0].getLegs().map(leg => leg.wpt.icaoStruct.ident);
}

/**
 * Turns the outer knob until the cursor is on the entry of FPL 0 that shows `entry`, its number, mark and waypoint
 * ('4:TITON'). The search turns clockwise and, once the cursor stops at the end of the list, counterclockwise.
 */
export async function cursorToEntry(u: HeadlessUnit, entry: string): Promise<void> {
	for (const dir of [1, -1]) {
		for (let i = 0; i < 40; i++) {
			const row = cursorRow(u);
			if (row >= 0 && u.screen.text()[row].slice(8, 17).trim() === entry) return;
			await outer(u, dir);
		}
	}
	throw new Error(`cursorToEntry: no entry "${entry}" in FPL 0\n${u.screen.text().join('\n')}`);
}

/** The cursor on `entry` of FPL 0, CLR, which asks Del, and ENT. */
async function deleteEntry(u: HeadlessUnit, entry: string): Promise<void> {
	await cursorToEntry(u, entry);
	u.panel.clr();
	await u.ticks(2);
	expectText(u, 'Del ', 'deleteEntry');
	u.panel.ent();
	await u.ticks(4);
}

/** The approach loaded, and the question of the first deletion: the cursor on the arrival's AUBRN, and CLR. */
export async function deleteQuestion(u: HeadlessUnit): Promise<void> {
	await loadApproach(u);
	await crsr(u);
	await cursorToEntry(u, DUPLICATES[0]);
	u.panel.clr();
	await u.ticks(2);
}

async function deleteAll(u: HeadlessUnit, entries: string[], result: string[]): Promise<void> {
	await crsr(u);
	for (const entry of entries) await deleteEntry(u, entry);
	await crsr(u);
	await answerCourse(u);
	const idents = fplIdents(u);
	if (idents.join(' ') !== result.join(' ')) throw new Error(`deleteAll: FPL 0 is ${idents.join(' ')}`);
}

/**
 * Deletes the waypoints that the departure, the arrival and the approach repeat from FPL 0, from the end of the list,
 * so that the numbers of the entries above stay. Ends with FPL 0 and the cursor off. The list stays where the cursor left
 * it until another page shows, so the steps turn to NAV 1 and back.
 */
export async function cleanUpDuplicates(u: HeadlessUnit): Promise<void> {
	await loadApproach(u);
	await deleteAll(u, DUPLICATES, CLEANED_UP);
	await showPage(u, 'NAV', 1);
	await outer(u, 1);
}

/**
 * FPL 0 complete, with its column on the desired tracks: CRSR, which comes on at the header in the top row, the outer knob
 * back to KYKM and forward to the title of the column, and CLR three times. The outer knob then scrolls until the
 * waypoints from YKM on show, and CRSR turns the cursor off.
 */
export async function dtkColumn(u: HeadlessUnit): Promise<void> {
	await cleanUpDuplicates(u);
	await crsr(u);
	await outer(u, -1);
	await outer(u, 1);
	for (let i = 0; i < 3; i++) {
		u.panel.clr();
		await u.ticks();
	}
	await outer(u, 4);
	await crsr(u);
	expectText(u, '3.TITON   291\u00B0', 'dtkColumn');
}

// The flight

/** The true course of runway 27 at KYKM, 274° magnetic with the variation there. */
const RUNWAY_27_TRUE = 289;
const CLIMB_KT = 90;
/** The groundspeed of the flight en route. */
const GROUNDSPEED_KT = 120;
/** The altitude of the aircraft on the arrival: the chart of CHINS5 has propeller aircraft cross RADDY at 10,000 ft. */
const ARRIVAL_ALTITUDE_FT = 10000;
/** The radial 284 of YKM, along which the departure runs to TITON, as a true course. */
const RADIAL_TRUE = courseDeg(YKM, TITON);

/**
 * The departure: FPL 0 complete, NAV 1 shown before takeoff, and the aircraft 2 NM out on runway heading, climbing. The
 * unit flies the leg from KYKM to YKM, which the SID load made active.
 */
async function climbOut(u: HeadlessUnit): Promise<void> {
	await cleanUpDuplicates(u);
	await outer(u, -1);
	expectText(u, 'NAV 1', 'climbOut');
	await flyTo(u, pointFrom(KYKM, RUNWAY_27_TRUE, 2), RUNWAY_27_TRUE, CLIMB_KT, 2300);
}

/** The aircraft in the turn back toward YKM, 3 NM west of it, and the Direct To page, which offers the active waypoint YKM. */
export async function directToYkmPage(u: HeadlessUnit): Promise<void> {
	await climbOut(u);
	const west = pointFrom(YKM, 270, 3);
	await flyTo(u, west, courseDeg(west, YKM), CLIMB_KT, 3000);
	await answerMessages(u);
	u.panel.directTo();
	await u.ticks(2);
}

/** The direct-to YKM: ENT approves the offered waypoint at once. The course message that follows is answered on the indicator. */
async function directToYkm(u: HeadlessUnit): Promise<void> {
	await directToYkmPage(u);
	u.panel.ent();
	await u.ticks(4);
	await answerCourse(u);
}

/** Turns the external indicator to a course. The unit reads it in its next calculation. */
async function turnIndicator(course: number): Promise<void> {
	coreSimEnv().sim.set('Nav OBS:1', 'degrees', course);
	await wait(2000);
}

/** The OBS button, and the time the unit takes to follow. */
async function obsButton(u: HeadlessUnit): Promise<void> {
	u.panel.obs();
	await wait(2000);
}

/**
 * OBS mode before YKM: the pilot turns the external indicator to 284, the radial of the SID, and presses the OBS button.
 * The unit reads the indicator, so the selected course is 284.
 */
export async function obsOnRadial(u: HeadlessUnit): Promise<void> {
	await directToYkm(u);
	await turnIndicator(284);
	await obsButton(u);
}

/** The aircraft `nm` out from YKM on the radial 284, flying outbound, in OBS mode. */
export async function outboundOnRadial(u: HeadlessUnit, nm: number): Promise<void> {
	await obsOnRadial(u);
	await flyTo(u, pointFrom(YKM, RADIAL_TRUE, nm), RADIAL_TRUE, CLIMB_KT, 4500);
}

/**
 * Back to leg mode 8 NM out on the radial with the OBS button: YKM lies behind, so the unit makes the leg from YKM to
 * TITON active. Its desired track differs from the indicator by more than 5°, and the course message that follows is
 * answered on the indicator.
 */
export async function legModeToTiton(u: HeadlessUnit): Promise<void> {
	await outboundOnRadial(u, 8);
	await obsButton(u);
	await answerCourse(u);
}

/**
 * OBS mode 2 NM before TITON on the radial, for the hold: the OBS button, with the indicator still on the desired track
 * of the leg, which the unit takes as the selected course through TITON.
 */
export async function obsAtTiton(u: HeadlessUnit): Promise<void> {
	await legModeToTiton(u);
	await flyTo(u, pointFrom(TITON, RADIAL_TRUE + 180, 2.2), RADIAL_TRUE, CLIMB_KT, 6500);
	await obsButton(u);
}

/** The waypoints the flight passes from the departure to CHINS, with the leg out of each. */
const ENROUTE_LEGS = ['YKM', 'TITON', 'CADED', 'CHINS', 'RADDY'].map(place);

/**
 * En route in leg mode at 10,000 ft, `nm` past CHINS on the leg to RADDY. The aircraft is staged a mile past each waypoint
 * before, so that the unit sequences them as in flight, and each course message is answered on the indicator.
 */
export async function pastChins(u: HeadlessUnit, nm: number): Promise<void> {
	await cleanUpDuplicates(u);
	await flyPastChins(u, nm);
}

/** The flight from KYKM to `nm` past CHINS in leg mode, with whatever procedures FPL 0 holds. Ends on NAV 1. */
async function flyPastChins(u: HeadlessUnit, nm: number): Promise<void> {
	await showPage(u, 'NAV', 1);
	for (let i = 0; i < ENROUTE_LEGS.length - 1; i++) {
		const track = courseDeg(ENROUTE_LEGS[i], ENROUTE_LEGS[i + 1]);
		await flyTo(u, pointFrom(ENROUTE_LEGS[i], track, 1), track, GROUNDSPEED_KT, ARRIVAL_ALTITUDE_FT);
	}
	await toPastChins(u, nm);
	await answerMessages(u);
	await toPastChins(u, nm);
	expectText(u, 'CHINS  \u25B6 RADDY', 'flyPastChins');
}

/** `nm` past CHINS on the leg to RADDY, 12 s of flight later than before, so that a due course message has come. */
async function toPastChins(u: HeadlessUnit, nm: number): Promise<void> {
	const at = pointFrom(CHINS, courseDeg(CHINS, RADDY), nm);
	await flyTo(u, at, courseDeg(at, RADDY), GROUNDSPEED_KT, ARRIVAL_ALTITUDE_FT, ADJUST_COURSE_DELAY / 1000 + 2);
}

// The descent and the approach

/** The position of the first waypoint of FPL 0 with the identifier `ident`. */
function fplWpt(u: HeadlessUnit, ident: string): {lat: number; lon: number} {
	const leg = u.props().memory.flightplans[0].getLegs().find(l => l.wpt.icaoStruct.ident === ident);
	if (leg === undefined) throw new Error(`fplWpt: no ${ident} in FPL 0 (${fplIdents(u).join(' ')})`);
	return {lat: leg.wpt.lat, lon: leg.wpt.lon};
}

/** The altitude of an aircraft on the vertical path: the advisory altitude of an active VNAV rounded to 10 ft, or `level`. */
function pathAltitude(u: HeadlessUnit, level: number): number {
	const advisory = u.props().vnav.advisoryAltitude;
	return advisory === null ? level : Math.round(advisory / 10) * 10;
}

/**
 * Puts the aircraft `nm` before the waypoint `to` of FPL 0 on the leg from `from` at 120 kt, on the vertical path if it has
 * begun and at `level` otherwise. A negative `nm` puts it as far past `to` on the same course.
 */
async function onLeg(u: HeadlessUnit, from: string, to: string, nm: number, level = ARRIVAL_ALTITUDE_FT): Promise<void> {
	const a = fplWpt(u, from);
	const b = fplWpt(u, to);
	const back = courseDeg(b, a);
	const p = nm >= 0 ? pointFrom(b, back, nm) : pointFrom(b, back + 180, -nm);
	const track = nm > 0 ? courseDeg(p, b) : back + 180;
	await flyTo(u, p, track, GROUNDSPEED_KT, pathAltitude(u, level), 3);
	// The advisory altitude is that of the new place now
	tut2Aircraft(u).altitudeFt = pathAltitude(u, level);
	await wait(1000);
}

/** A mile past the waypoint `at` on the leg to `next`, so that the unit has sequenced it, with the course message answered. */
async function pastWaypoint(u: HeadlessUnit, from: string, at: string, next: string, level = ARRIVAL_ALTITUDE_FT): Promise<void> {
	await onLeg(u, from, at, 1, level);
	await onLeg(u, at, next, distanceNm(fplWpt(u, at), fplWpt(u, next)) - 1, level);
	await answerCourse(u);
}

/** ALT 2 as the ALT button opens it, over ALT 1, with the cursor on the selected altitude. */
async function openAlt2(u: HeadlessUnit): Promise<void> {
	for (let i = 0; i < 2; i++) {
		u.panel.alt();
		await u.ticks(2);
	}
}

/**
 * The entries of ALT 2 for a descent, from the cursor on the selected altitude to the cursor on the vertical speed: the
 * selected altitude, the waypoint `waypointSteps` after the active one, the offset, the groundspeed 120 kt, and the
 * vertical speed, which starts VNAV as the cursor arrives and is then turned to -0600 for a descent at about 3 degrees.
 */
async function enterDescent(u: HeadlessUnit, altitudeFt: number, waypointSteps: number, offsetNm: number): Promise<void> {
	await inner(u, altitudeFt / 100);
	await outer(u, 1);
	await inner(u, waypointSteps);
	await outer(u, 1);
	await inner(u, offsetNm);
	await outer(u, 1);
	await inner(u, GROUNDSPEED_KT);
	await outer(u, 1);
	expectText(u, 'Vnv Alt', 'enterDescent');
	for (let i = 0; i < 10 && !u.screen.text()[3].includes('-0600'); i++) await inner(u, -1);
	expectText(u, '-0600fpm', 'enterDescent');
}

/** The descent to COVOG planned on ALT 2, 12 NM past CHINS at 10,000 ft: 6,000 ft at COVOG, 120 kt and 600 fpm. ALT 2 stays with the cursor on the vertical speed. */
export async function vnavToCovog(u: HeadlessUnit): Promise<void> {
	await pastChins(u, 12);
	await openAlt2(u);
	// RADDY is the active waypoint; HUMPP and COVOG follow
	await enterDescent(u, 6000, 2, 0);
}

/** ALT 2 closed with ALT, and the last line of NAV 1 set to the state of VNAV: CRSR, the outer knob down, and CLR twice. */
async function nav1Vnv(u: HeadlessUnit): Promise<void> {
	await vnavToCovog(u);
	u.panel.alt();
	await u.ticks(2);
	await crsr(u);
	await outer(u, 1);
	u.panel.clr();
	u.panel.clr();
	await u.ticks(2);
	await crsr(u);
	expectText(u, '>Vnv', 'nav1Vnv');
}

/** The countdown on NAV 1: past RADDY, 10 NM before HUMPP at 10,000 ft. */
export async function vnavCountdown(u: HeadlessUnit): Promise<void> {
	await nav1Vnv(u);
	await pastWaypoint(u, 'CHINS', 'RADDY', 'HUMPP');
	await onLeg(u, 'RADDY', 'HUMPP', 10);
}

/** 5.5 NM before HUMPP: the message Vnv Alert, 90 seconds before the descent point, not read yet. */
async function vnvAlert(u: HeadlessUnit): Promise<void> {
	await vnavCountdown(u);
	await onLeg(u, 'RADDY', 'HUMPP', 5.5);
}

/**
 * 2 NM before HUMPP on the path: VNAV became active 3 NM before HUMPP, and within 30 NM of KBFI, about 2 NM before HUMPP, the
 * unit armed the approach. Press ALT To Set Baro waits unread.
 */
export async function descentArmed(u: HeadlessUnit): Promise<void> {
	await vnvAlert(u);
	await answerMessages(u);
	await onLeg(u, 'RADDY', 'HUMPP', 2.8);
	await onLeg(u, 'RADDY', 'HUMPP', 1.9);
}

/** Press ALT To Set Baro answered with ALT: ALT 1 over NAV 1, with the cursor on the baro setting. */
export async function altBaro(u: HeadlessUnit): Promise<void> {
	await descentArmed(u);
	u.panel.alt();
	await u.ticks(4);
	await answerNothingLeft(u);
}

/** Fails while a message is unread. */
async function answerNothingLeft(u: HeadlessUnit): Promise<void> {
	await wait(1000);
	const unread = u.props().messageHandler.getMessages().filter(m => !m.seen);
	if (unread.length > 0) throw new Error(`unread: ${unread.map(m => m.message.join(' / ')).join(' | ')}`);
}

/** The descent on NAV 1: the ALT pages closed again, past HUMPP, 4 NM before COVOG on the path. */
export async function descent(u: HeadlessUnit): Promise<void> {
	await altBaro(u);
	// ALT 2, and back to NAV 1
	for (let i = 0; i < 2; i++) {
		u.panel.alt();
		await u.ticks(2);
	}
	await pastWaypoint(u, 'RADDY', 'HUMPP', 'COVOG');
	await onLeg(u, 'HUMPP', 'COVOG', 4);
}

/** The altitude the approach chart has from COVOG on until the next restriction; the screens show none. */
const AFTER_COVOG_FT = 5000;

/** 1.8 NM before the FAF DUANE, where the approach has become active. VNAV ended at COVOG. */
export async function approachActive(u: HeadlessUnit): Promise<void> {
	await descent(u);
	await pastWaypoint(u, 'HUMPP', 'COVOG', 'AUBRN', AFTER_COVOG_FT);
	await pastWaypoint(u, 'COVOG', 'AUBRN', 'DUANE', AFTER_COVOG_FT);
	await onLeg(u, 'AUBRN', 'DUANE', 1.8, 3000);
}

/**
 * NAV 4 past the threshold of runway 32L, the MAP, by 1 NM on the extended final approach course, in approach active mode.
 * The pilot has set NAV 4 up for the approach and stays on it.
 */
export async function pastThreshold(u: HeadlessUnit): Promise<void> {
	await approachActive(u);
	await showApproachMap(u);
	await pastWaypoint(u, 'AUBRN', 'DUANE', 'RW32L', 2000);
	await onLeg(u, 'DUANE', 'RW32L', 1, 500);
	await onLeg(u, 'DUANE', 'RW32L', -0.95, 1000);
}

/** The missed approach: the Direct To page opened from NAV 4 past the MAP, which offers its first waypoint. */
export async function directToFevas(u: HeadlessUnit): Promise<void> {
	await pastThreshold(u);
	u.panel.directTo();
	await u.ticks(2);
}

// The map

/** The settings of NAV 4 a pilot has from tutorial flight 1: actual track up, the AUTO range scale. */
function trackUp(boot: NonNullable<ScreenDescription['boot']>): NonNullable<ScreenDescription['boot']> {
	return {...boot, storage: {...boot.storage, [setting('nav4Orientation')]: 'TK'}};
}

/** tut2Boot with the map in actual track up, which the pilot chose in tutorial flight 1 and the unit keeps. */
export const tut2MapBoot = trackUp(tut2Boot);

/** From NAV 1 to NAV 4, one step of the inner knob counterclockwise, and two calculation ticks for the map. */
export async function showMap(u: HeadlessUnit): Promise<void> {
	expectText(u, 'NAV 1', 'showMap');
	u.panel.inner(-1);
	await u.ticks(8);
}

/**
 * NAV 4 for the approach, the AUTO range scale kept: the last line of the status column turned from the groundspeed to the
 * cross-track error. CRSR, the outer knob two steps counterclockwise past Menu?, CLR twice, and CRSR.
 */
export async function showApproachMap(u: HeadlessUnit): Promise<void> {
	await showMap(u);
	await crsr(u);
	await outer(u, -2);
	for (let i = 0; i < 2; i++) {
		u.panel.clr();
		await u.ticks();
	}
	await crsr(u);
}

// Without approaches

/** The unit of an aircraft approved for IFR en route only, which has no APT 8. The pilot loads the departure and the arrival as with approaches. */
export const tut2NoApproachBoot: NonNullable<ScreenDescription['boot']> = {
	...tut2Boot,
	panelXml: '<PlaneHTMLConfig><Instrument><Name>KLN89</Name><Approval>EnRoute</Approval></Instrument></PlaneHTMLConfig>',
};

/** FPL 0 of a unit without approaches once the duplicates are deleted: the arrival keeps HUMPP and AUBRN. */
const CLEANED_UP_NO_APPROACH = ['KYKM', 'YKM', 'TITON', 'CADED', 'CHINS', 'RADDY', 'HUMPP', 'AUBRN', 'KBFI'];

/** FPL 0 of a unit without approaches with the duplicates deleted. Ends as `cleanUpDuplicates`. */
async function cleanUpNoApproach(u: HeadlessUnit): Promise<void> {
	await loadStar(u);
	await deleteAll(u, ['7.YKM', '6:CHINS', '4:TITON'], CLEANED_UP_NO_APPROACH);
	await showPage(u, 'NAV', 1);
	await outer(u, 1);
}

/**
 * The descent planned to KBFI on a unit without approaches, 12 NM past CHINS at 10,000 ft: the selected altitude 700 ft,
 * the pattern altitude of runway 32L, the VNAV waypoint KBFI with an offset of 3 NM before it, 120 kt and 600 fpm. ALT 2
 * stays with the cursor on the vertical speed.
 */
export async function vnavToKbfi(u: HeadlessUnit): Promise<void> {
	await cleanUpNoApproach(u);
	await flyPastChins(u, 12);
	await openAlt2(u);
	// RADDY is the active waypoint; HUMPP, AUBRN and KBFI follow
	await enterDescent(u, 700, 3, -3);
}
