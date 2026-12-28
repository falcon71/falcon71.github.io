// Steps that the screens of the APT pages share.
import {showPage, type HeadlessUnit} from '../../generator/api.ts';

/** Enters an identifier on APT 1, which the other APT pages share, and turns the cursor off again. */
export async function showAirport(u: HeadlessUnit, ident: string): Promise<void> {
	await showPage(u, 'APT', 1);
	u.panel.keyboard();
	u.panel.type(ident);
	await u.ticks(4);
	u.panel.keyboard();
	u.panel.crsr();
	await u.ticks(4);
}
