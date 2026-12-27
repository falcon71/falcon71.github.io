/**
 * The plain lists of names of the aircraft developer pages: the simulator's own SimVars and K events, taken from a generated
 * list of the site without the annotations. The component DeveloperNames.astro renders what this builds.
 */
import type { Lists } from './developerTable';

export type NamesList = 'simVarsWritten' | 'kEvents' | 'simVarsRead';

export interface NamesFilter {
	/**
	 * `simVarsWritten` and `kEvents`: only the names `Output.WriteGPSSimVars` gates (true) or the others (false).
	 * A name is gated when every port it is written through is gated; a name with no port (a list generated with --no-ports)
	 * is not. A name written through both kinds of port is "partly" gated and the build stops for it, unless it is in
	 * `partlyGated` of the site, which says which list it belongs to.
	 */
	gated?: boolean;
	/** `simVarsRead`: through a port (`interface`), by a plain call (`direct`) or only in the receiver model. */
	source?: 'interface' | 'direct' | 'receiver';
}

/** One entry of the list: a name, or a SimVar that a panel.xml key names. */
export type NameItem = { kind: 'name'; name: string } | { kind: 'key'; path: string; href: string };

/** What a site gives besides its lists. */
export interface NamesSite {
	/** Where the panel.xml keys are described. The anchor of a key is its path in lower case without dots. */
	panelXmlPage: string;
	/**
	 * The site's PARTLY_GATED (src/lib/developerNames.ts): the SimVars written through a gated and an ungated port, each
	 * with the answer to "does Output.WriteGPSSimVars silence it?". Nothing else may be partly gated: any other name stops
	 * the build, so that none lands in a list unnoticed. An entry whose name is no longer partly gated, or gone, stops the
	 * build as well.
	 */
	partlyGated: Record<string, boolean>;
	/**
	 * The site's NEVER_READ (src/lib/developerNames.ts): the SimVars the code of the receiver names and the unit never reads,
	 * because that code does not run in it. `simVarsRead` leaves them out. An entry the list does not have as a read of the
	 * receiver stops the build.
	 */
	neverRead: string[];
}

/** An entry that is no SimVar but the place of one, named by a panel.xml key: `<Input.HeadingInput>`. */
const PLACEHOLDER = /^<([A-Za-z][A-Za-z0-9]*(?:\.[A-Za-z][A-Za-z0-9]*)*)>$/;

/** A name with an index to fill in: `ENG FUEL FLOW PPH:<i>`. */
const TEMPLATE = /:<[a-z]+>$/;

/** The section of a panel.xml key on the page that describes them. */
export const panelKeyHref = (panelXmlPage: string, path: string): string => `${panelXmlPage}#${path.replace(/\./g, '').toLowerCase()}`;

const isPartly = (via: { gated: boolean }[]): boolean => via.some((v) => v.gated) && via.some((v) => !v.gated);

function isGated(list: string, entry: { name: string; writeVia: { gated: boolean }[] }, partlyGated: NamesSite['partlyGated']): boolean {
	if (isPartly(entry.writeVia)) {
		const decided = list === 'simVarsWritten' ? partlyGated[entry.name] : undefined;
		if (decided === undefined) throw new Error(`DeveloperNames: "${entry.name}" is written through gated and ungated ports; decide in PARTLY_GATED (src/lib/developerNames.ts) whether Output.WriteGPSSimVars silences it`);
		return decided;
	}
	return entry.writeVia.length > 0 && entry.writeVia.every((v) => v.gated);
}

/**
 * @throws when a filter does not belong to the list, or a placeholder names no panel.xml key, so that a page cannot silently
 *   show something other than it says
 */
export function buildNames(
	list: NamesList,
	lists: Pick<Lists, NamesList | 'panelKeys'>,
	{ panelXmlPage, partlyGated, neverRead }: NamesSite,
	filter: NamesFilter = {},
): NameItem[] {
	if (filter.gated !== undefined && list === 'simVarsRead') throw new Error('DeveloperNames: "gated" is for simVarsWritten and kEvents, not simVarsRead');
	if (filter.source !== undefined && list !== 'simVarsRead') throw new Error(`DeveloperNames: "source" is for simVarsRead, not ${list}`);

	let names: string[];
	if (list === 'simVarsRead') {
		for (const name of neverRead) {
			if (!lists.simVarsRead.some((e) => e.name === name && e.source === 'receiver')) throw new Error(`DeveloperNames: NEVER_READ names "${name}", which is no SimVar only the receiver reads; remove the entry`);
		}
		names = lists.simVarsRead.filter((e) => !neverRead.includes(e.name)).filter((e) => filter.source === undefined || e.source === filter.source).map((e) => e.name);
	} else {
		const written = lists[list];
		if (list === 'simVarsWritten') {
			for (const name of Object.keys(partlyGated)) {
				const entry = written.find((e) => e.name === name);
				if (entry === undefined || !isPartly(entry.writeVia)) throw new Error(`DeveloperNames: PARTLY_GATED names "${name}", which is no longer a partly gated SimVar the unit writes; remove the entry`);
			}
		}
		const gated = written.map((e) => isGated(list, e, partlyGated)); // decides every name, so that an undecided one stops the build
		names = written.filter((e, i) => filter.gated === undefined || gated[i] === filter.gated).map((e) => e.name);
	}

	if (names.length === 0) {
		const filters = Object.entries(filter).map(([key, value]) => `${key}=${value}`).join(', ');
		throw new Error(`DeveloperNames: the list "${list}"${filters === '' ? '' : ` with ${filters}`} is empty, so the page would show nothing under its heading`);
	}

	const keys = new Set(lists.panelKeys.map((k) => k.path));
	return names.map((name): NameItem => {
		const placeholder = PLACEHOLDER.exec(name);
		if (placeholder === null) {
			// A generator that meets a form it does not know stops; the one accepted template is `ENG FUEL FLOW PPH:<i>`
			if (name.includes('<') && !TEMPLATE.test(name)) throw new Error(`DeveloperNames: "${name}" is neither a template (NAME:<i>) nor the place of a panel.xml key's SimVar (<Key.Path>)`);
			return { kind: 'name', name };
		}
		const path = placeholder[1];
		if (!keys.has(path)) throw new Error(`DeveloperNames: "${name}" stands for the SimVar of the panel.xml key ${path}, which the generated key list does not have`);
		return { kind: 'key', path, href: panelKeyHref(panelXmlPage, path) };
	});
}
