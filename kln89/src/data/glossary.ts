/**
 * The single source for every explained term. <Term> builds its tooltip from here and the glossary page lists
 * the whole collection, so the two never disagree.
 *
 * An entry comes from the KLN 90B's glossary when a page first needs it (docs/kln89-house-rules.md, section 3).
 */
export interface GlossaryEntry {
	/** The written-out form, e.g. "Cross-track error" */
	expansion?: string;
	/** One or two sentences, plain text */
	text: string;
}

export const glossary: Record<string, GlossaryEntry> = {
	DTK: {
		expansion: 'Desired track',
		text: 'The magnetic course of the active leg at the point abeam the aircraft, or the selected course in OBS mode.',
	},
	XTK: {
		expansion: 'Cross-track error',
		text: 'How far the aircraft is to the side of the active leg or the selected course, in NM. The D-bar of NAV 1 shows it, and CLR on that line gives it as a distance.',
	},
	MSG: {
		text: 'The message prompt in the status column: it flashes while a message is unread and stays steady while the unit holds only messages you have read. The MSG button shows them.',
	},
	ENT: {
		text: 'The enter prompt. It flashes in the status column when ENT accepts what you have entered or selected.',
	},
	EFB: {
		expansion: 'Electronic flight bag',
		text: 'The tablet in the cockpit of Microsoft Flight Simulator 2024. Its flight planner app can send a route to the unit and request the active flight plan from it.',
	},
	CRSR: {
		expansion: 'Cursor',
		text: 'Replaces the page identification in the status column while the cursor is on. Pressing the CRSR button turns the cursor off again.',
	},
};

/** The anchor of a term on the glossary page */
export function glossaryAnchor(term: string): string {
	return term.toLowerCase().replace(/[^a-z0-9]+/g, '-');
}
