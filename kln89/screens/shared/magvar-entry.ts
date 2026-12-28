// The steps that enter a magnetic variation of the pilot's own on SET 2, which screens share.
import {showPage, type HeadlessUnit} from '../../generator/api.ts';

/** SET 2 with the entry of the magnetic variation 16° E complete, before ENT */
export async function typeMagvar(u: HeadlessUnit): Promise<void> {
	await showPage(u, 'SET', 2);
	u.panel.crsr();
	await u.ticks();
	// To the last field of the page
	u.panel.outer(10);
	await u.ticks();
	// The first step of the inner knob opens the entry with 0
	u.panel.inner(1);
	u.panel.inner(1);
	u.panel.outer(1);
	u.panel.inner(7);
	u.panel.outer(1);
	u.panel.inner(1);
	await u.ticks();
}
