// The states that the screens of APT 7 and APT 8 in the page reference share: the unit on the ground at an airport, with
// an empty FPL 0. Each function brings the unit to one step of the selection of a SID, a STAR or an approach.
import {answerMessages, place, showPage, wait, type HeadlessUnit, type ScreenDescription} from '../../generator/api.ts';
import {showAirport} from './apt-pages.ts';

/** On the ground at `ident`, FPL 0 empty; the harness's unit is approved for approaches, which gives it APT 8 */
export function aptBoot(ident: string): NonNullable<ScreenDescription['boot']> {
	return {position: place(ident)};
}

/** APT 7 of `ident`, the first of its screens (the SIDs of an airport that has SIDs and STARs), cursor off */
export async function apt7(u: HeadlessUnit, ident: string): Promise<void> {
	await showAirport(u, ident);
	await showPage(u, 'APT', 7);
}

/** APT 7 of KSEA with the STARs: the second of its screens */
export async function starsOfKsea(u: HeadlessUnit): Promise<void> {
	await apt7(u, 'KSEA');
	u.panel.inner(1);
	await u.ticks(4);
}

/** APT 7 of KSEA with the SIDs and the cursor on the first, BANGR9 */
export async function cursorOnBangr9(u: HeadlessUnit): Promise<void> {
	await apt7(u, 'KSEA');
	u.panel.crsr();
	await u.ticks(4);
}

/** BANGR9 chosen: its list of runways, with the cursor on RW16L */
export async function bangr9Runways(u: HeadlessUnit): Promise<void> {
	await cursorOnBangr9(u);
	u.panel.ent();
	await u.ticks(8);
	u.panel.outer(1);
	await u.ticks(4);
}

/** A runway chosen: the transitions of BANGR9, with the cursor on the first */
export async function bangr9Transitions(u: HeadlessUnit): Promise<void> {
	await bangr9Runways(u);
	u.panel.ent();
	await u.ticks(8);
}

/** The first transition chosen: the waypoints of BANGR9, with the cursor on ADD TO FPL 0? */
export async function bangr9Waypoints(u: HeadlessUnit): Promise<void> {
	await bangr9Transitions(u);
	u.panel.ent();
	await u.ticks(8);
}

/** ADD TO FPL 0? with KSEA not in FPL 0: the question whether to add the airport */
export async function bangr9AddQuestion(u: HeadlessUnit): Promise<void> {
	await bangr9Waypoints(u);
	u.panel.ent();
	await u.ticks(8);
}

/**
 * Loads BANGR9 into the empty FPL 0, then selects it a second time up to ADD TO FPL 0? and presses ENT: FPL 0 holds a
 * SID already, so the unit asks whether to replace it
 */
export async function bangr9ReplaceQuestion(u: HeadlessUnit): Promise<void> {
	await bangr9AddQuestion(u);
	u.panel.ent();
	await wait(2000);
	await answerMessages(u);
	// The load shows FPL 0 with the cursor off; APT 7 is selected again
	await showPage(u, 'APT', 7);
	u.panel.crsr();
	await u.ticks(4);
	u.panel.ent();
	await u.ticks(8);
	u.panel.outer(1);
	await u.ticks(4);
	u.panel.ent();
	await u.ticks(8);
	u.panel.ent();
	await u.ticks(8);
	u.panel.ent();
	await u.ticks(8);
}

/** APT 8 of `ident`, cursor off */
export async function apt8(u: HeadlessUnit, ident: string): Promise<void> {
	await showAirport(u, ident);
	await showPage(u, 'APT', 8);
}

/** The RNAV approach to 34L at KSEA chosen: its IAFs, with the cursor on SONDR */
export async function rnav34lIafs(u: HeadlessUnit): Promise<void> {
	await apt8(u, 'KSEA');
	u.panel.crsr();
	await u.ticks(4);
	// The fifth approach of the list
	u.panel.outer(4);
	await u.ticks(4);
	u.panel.ent();
	await u.ticks(8);
	u.panel.outer(1);
	await u.ticks(4);
}

/** SONDR chosen: the waypoints of the approach, with the cursor on ADD TO FPL 0? */
export async function rnav34lWaypoints(u: HeadlessUnit): Promise<void> {
	await rnav34lIafs(u);
	u.panel.ent();
	await u.ticks(8);
}

/** The cursor moved up into the waypoints of the approach, which scrolls the row above the last */
export async function rnav34lWaypointsScrolled(u: HeadlessUnit): Promise<void> {
	await rnav34lWaypoints(u);
	u.panel.outer(-2);
	await u.ticks(4);
}
