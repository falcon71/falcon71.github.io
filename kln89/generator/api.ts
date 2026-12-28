// What a screen.ts imports. The harness helpers are re-exported so that a screen description needs one import.
import {vi} from 'vitest';
import type {HeadlessUnit} from '../../vendor/kln89/kln89/test/harness/boot';
import {Aircraft, type AircraftInit} from '../../vendor/kln89/klncore/testing/flight/Aircraft';
import {coreSimEnv} from '../../vendor/kln89/klncore/testing/sim/install';
import {STATUS_COLUMNS} from '../src/lib/display.ts';

export {defineScreen, setting, type ScreenDescription} from './lib/generate.ts';
export type {FieldDef, Locator} from './lib/fields.ts';
export type {HeadlessUnit};
export {facility, place} from './lib/navdata.ts';
export {airport} from './harness-lgpl/builders.ts';
export {savedFlightplan} from '../../vendor/kln89/kln89/test/harness/flightplan';
export {moveAircraft, showNearest, CALC_TICK} from '../../vendor/kln89/kln89/test/harness/nearest';
export {showPage} from '../../vendor/kln89/kln89/test/harness/waypointPages';
export {START_UP_MS} from '../../vendor/kln89/kln89/test/harness/pages';
export {ADJUST_COURSE_DELAY} from '../../vendor/kln89/kln89/src/data/ModeMessages';
export {Aircraft, type AircraftInit};
export {courseDeg, distanceNm, pointFrom} from '../../vendor/kln89/klncore/testing/flight/geo';

/** Advances the simulated clock of the unit. */
export function wait(ms: number): Promise<void> {
	return vi.advanceTimersByTimeAsync(ms).then(() => undefined);
}

/** How often flyAircraft moves the aircraft: every display tick, so that every calculation tick reads a new position */
const FLY_STEP_MS = 250;

/**
 * Puts an aircraft into the sim that flies straight on, at its groundspeed along its great circle, for as long as the
 * unit runs. The receiver takes its track from the move, so a page shows a track only while the aircraft moves.
 * @returns the aircraft, which the steps may change (its groundspeed, its track)
 */
export function flyAircraft(init: AircraftInit): Aircraft {
	const aircraft = new Aircraft(init);
	const sim = coreSimEnv().sim;
	const write = () => aircraft.writeTo(sim, coreSimEnv().magvar(aircraft.lat, aircraft.lon));
	write();
	// On the fake clock, which the harness clears when the unit is torn down
	setInterval(() => {
		aircraft.moveAlongTrack(aircraft.groundspeedKt * FLY_STEP_MS / 3_600_000);
		write();
	}, FLY_STEP_MS);
	return aircraft;
}

/** The message `Adj Nav Crs to` with its course and the degree sign, on the message page: the course the unit asks for */
const ADJUST_COURSE = /Adj Nav Crs to +(\d+)\u00B0/;
/** The cell of the divider between the status column and the page area, which a full-screen page covers */
const DIVIDER = '|';
/** More than the message page ever shows in turn */
const MAX_MSG_PRESSES = 10;

/** Whether the status column and the page area show, rather than a full-screen page such as the message page */
const framed = (unit: HeadlessUnit) => unit.screen.text().every(row => row[STATUS_COLUMNS] === DIVIDER);

/**
 * Does what a pilot does about the messages: presses MSG, reads every message, sets the course of the external
 * indicator (the sim variable Nav OBS:1, which the unit reads) when the unit asks for it with `Adj Nav Crs to`, and
 * presses MSG until the page is back. Waits two seconds then, so that the unit reads the indicator.
 * @throws Error when MSG does not bring the page back
 */
export async function answerMessages(unit: HeadlessUnit): Promise<void> {
	unit.panel.msg();
	await unit.ticks();
	for (let i = 0; i < MAX_MSG_PRESSES && !framed(unit); i++) {
		for (const row of unit.screen.text()) {
			const course = ADJUST_COURSE.exec(row);
			if (course !== null) coreSimEnv().sim.set('Nav OBS:1', 'degrees', Number(course[1]));
		}
		unit.panel.msg();
		await unit.ticks();
	}
	if (!framed(unit)) throw new Error(`answerMessages: MSG did not leave the message page:\n${unit.screen.text().join('\n')}`);
	await wait(2000);
}
