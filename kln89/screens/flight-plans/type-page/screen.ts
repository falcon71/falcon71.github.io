import {ICAO, type Facility, type AirportFacility, type FlightPlanLeg} from '@microsoft/msfs-sdk';
import {defineScreen, facility, place, savedFlightplan, showPage, wait, type HeadlessUnit} from '../../../generator/api.ts';
import {intersection} from '../../../generator/harness-lgpl/builders.ts';
import {ACTIVE, CRSR, DIS, MODE, PROMPT} from '../../shared/status-column.ts';

/**
 * The extract has the terminal waypoint NNUTT of KPDX only as the plain fix of the FAA data, without its airport, so that
 * the unit takes it for an en route fix. A screen about the waypoint type identification page makes it the terminal
 * waypoint that it is: the same position with the airport in its ICAO, and the legs of the arrival KRATR3 that fly over it
 * name that one.
 */
function makeTerminal(u: HeadlessUnit): void {
	const plain = u.navdata.all().find(f => f.icaoStruct.ident === 'NNUTT');
	if (plain === undefined) throw new Error('NNUTT is not in the navdata');
	const oldUid = ICAO.getUid(plain.icaoStruct);
	const terminal = intersection('NNUTT', plain.lat, plain.lon, {region: plain.icaoStruct.region, airport: 'KPDX'});
	const apt = u.navdata.all().find(f => f.icaoStruct.ident === 'KPDX' && 'arrivals' in f) as AirportFacility;
	const legsOf = (legs: readonly Readonly<FlightPlanLeg>[]) => legs.forEach(l => {
		if (l.fixIcaoStruct.ident === 'NNUTT') (l as FlightPlanLeg).fixIcaoStruct = terminal.icaoStruct;
	});
	for (const p of apt.arrivals) {
		legsOf(p.commonLegs);
		p.enRouteTransitions.forEach(t => legsOf(t.legs));
		p.runwayTransitions.forEach(t => legsOf(t.legs));
	}
	// The unit finds a waypoint by its ident, so the plain fix gives way to the terminal waypoint instead of standing beside it
	const index = (u.navdata as unknown as {byUid: Map<string, Facility>}).byUid;
	index.delete(oldUid);
	(plain as {icaoStruct: unknown}).icaoStruct = terminal.icaoStruct;
	index.set(ICAO.getUid(terminal.icaoStruct), plain);
}

defineScreen(import.meta.url, {
	title: 'The waypoint type identification page',
	boot: {position: place('KPDX'), storage: savedFlightplan(1, [facility('KPDX')])},
	steps: async u => {
		makeTerminal(u);
		await showPage(u, 'FPL', 1);
		u.panel.crsr();
		// From Use? over Inverted?, KPDX and the title of the column to the blank position
		u.panel.outer(4);
		await u.ticks();
		u.panel.keyboard();
		u.panel.type('NNUTT');
		await u.ticks(4);
		u.panel.keyboard();
		u.panel.ent();
		await wait(1000);
		u.panel.ent();
		// The unit loads the airport of the waypoint to see whether a procedure flies over it
		await wait(12000);
	},
	fields: [
		{id: 'ident', find: {re: /NNUTT/, area: 'P', row: 0}},
		{id: 'title', find: {re: /Used as:/, area: 'P'}},
		{id: 'number', find: {re: /2(?= 1 En)/, area: 'P', row: 1}},
		{id: 'en-route', find: {re: /1 En Route\?/, area: 'P'}},
		{id: 'sid-star', find: {re: /2 SID\/STAR\?/, area: 'P'}},
		DIS,
		ACTIVE,
		PROMPT,
		MODE,
		CRSR,
	],
});
