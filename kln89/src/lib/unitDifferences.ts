/**
 * The names only one of the two units has, for the page "Differences from the KLN 90B": computed from the generated lists
 * (src/data/developers/generated/) of this site and of the KLN 90B site. The component UnitDifferences.astro renders what this
 * builds. These lists are all this site reads from the KLN 90B site.
 */
import { panelKeyHref, type NameItem } from '../../../shared/site/lib/developerNames.ts';

export type Unit = 'kln89' | 'kln90b';
export type DifferenceList = 'hEvents' | 'lvars' | 'simVarsWritten' | 'kEvents' | 'simVarsRead' | 'panelKeys';

/** The generated lists of a unit, as far as the comparison reads them. */
export interface UnitLists {
	hEvents: { name: string }[];
	lvars: { name: string }[];
	simVarsWritten: { name: string }[];
	kEvents: { name: string }[];
	simVarsRead: { name: string; source: string }[];
	panelKeys: { path: string }[];
}

/** A name, with the section that describes it on the site of the unit that has it, or a SimVar that a panel.xml key names. */
export type DifferenceItem = { kind: 'name'; name: string; href?: string } | Extract<NameItem, { kind: 'key' }>;

const TITLES: Record<Unit, string> = { kln89: 'KLN 89', kln90b: 'KLN 90B' };
const page = (unit: Unit, slug: string) => `/${unit}/developers/${slug}/`;

/** The anchor of a heading that is an H event or an LVar: `H:KLN90B_ENT_Push` is `#hkln90b_ent_push`. */
const anchor = (heading: string) => `#${heading.toLowerCase().replace(/[^a-z0-9_-]/g, '')}`;

/** An entry of simvars-read.json that is the place of a SimVar named by a panel.xml key: `<Input.HeadingInput>`. */
const PLACEHOLDER = /^<([A-Za-z0-9.]+)>$/;

/** The simulator does not distinguish the case of a SimVar or a K event. */
const sameInSimulator = (name: string) => name.toUpperCase();

/**
 * The names of `list` that only the unit `only` has, in the order of its generated list.
 *
 * `simVarsRead` lists what the unit reads through a port or directly and the other unit reads in no way at all. What only the
 * receiver model reads (position, attitude, time) is the simulator's state and left out. A SimVar both units read, each in its
 * own way, is no difference, because an aircraft that sets it serves both.
 *
 * @throws when nothing is left, because the heading of the page would stand over nothing
 */
export function unitDifferences(list: DifferenceList, only: Unit, lists: Record<Unit, UnitLists>): DifferenceItem[] {
	if (!(only in TITLES)) throw new Error(`UnitDifferences: only="${only}" is no unit (${Object.keys(TITLES).join(', ')})`);
	const other: Unit = only === 'kln89' ? 'kln90b' : 'kln89';
	const own = lists[only];
	const others = lists[other];

	const items = ((): DifferenceItem[] => {
		switch (list) {
			case 'hEvents':
				return missing(own.hEvents, others.hEvents, (e) => e.name).map(({ name }) => named(`H:${name}`, `${page(only, 'controls')}${anchor(`H:${name}`)}`));
			case 'lvars':
				return missing(own.lvars, others.lvars, (e) => e.name).map(({ name }) => named(name, `${page(only, 'variables')}${anchor(name)}`));
			case 'panelKeys':
				return missing(own.panelKeys, others.panelKeys, (e) => e.path).map(({ path }) => named(path, panelKeyHref(page(only, 'panel-xml'), path)));
			case 'simVarsWritten':
			case 'kEvents':
				return missing(own[list], others[list], (e) => sameInSimulator(e.name)).map(({ name }) => named(name));
			case 'simVarsRead':
				return missing(own.simVarsRead.filter((e) => e.source !== 'receiver'), others.simVarsRead, (e) => sameInSimulator(e.name)).map(({ name }) => {
					const path = PLACEHOLDER.exec(name)?.[1];
					return path === undefined ? named(name) : { kind: 'key', path, href: panelKeyHref(page(only, 'panel-xml'), path) };
				});
			default:
				throw new Error(`UnitDifferences: "${list}" is no list of names`);
		}
	})();
	if (items.length === 0) {
		throw new Error(`UnitDifferences: the list "${list}" has no name that only the ${TITLES[only]} has, so the heading of the page would stand over nothing; remove the heading and the list`);
	}
	return items;
}

const named = (name: string, href?: string): DifferenceItem => (href === undefined ? { kind: 'name', name } : { kind: 'name', name, href });

/** The entries of `own` that `others` does not have, by their key. */
function missing<T, U extends T>(own: U[], others: T[], keyOf: (entry: T) => string): U[] {
	const keys = new Set(others.map(keyOf));
	return own.filter((entry) => !keys.has(keyOf(entry)));
}
