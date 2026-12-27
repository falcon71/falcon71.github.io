/**
 * The state of one pair of knobs of the knob demo and the page tree it shows. The outer knob selects the page type, the
 * inner knob the page within it; both wrap around, and a page type comes back with the page last used in it.
 */

/** A page type of the tree: its name, and its pages as the site writes them, both in knob order */
export interface KnobPageGroup {
	name: string;
	pages: string[];
	/** Pages that exist only in some installations */
	optional?: string[];
	/** The page type comes back on its first page, not on the page last used in it */
	startsOver?: boolean;
}

export type Knob = 'outer' | 'inner';

export interface KnobState {
	/** The selected page type */
	type: number;
	/** The last page of each page type */
	page: number[];
}

export interface TreePage {
	name: string;
	current: boolean;
	optional: boolean;
}

export interface TreeType {
	name: string;
	current: boolean;
	/** The pages of the selected page type; empty for the others and for a page type of one page */
	pages: TreePage[];
}

export function initialState(tree: KnobPageGroup[], startType: number): KnobState {
	return {type: startType, page: tree.map(() => 0)};
}

const wrap = (i: number, n: number) => (i + n) % n;

export function turn(state: KnobState, tree: KnobPageGroup[], knob: Knob, dir: 1 | -1): KnobState {
	const page = [...state.page];
	if (knob === 'outer') {
		if (tree[state.type].startsOver) page[state.type] = 0;
		return {type: wrap(state.type + dir, tree.length), page};
	}
	page[state.type] = wrap(page[state.type] + dir, tree[state.type].pages.length);
	return {type: state.type, page};
}

/** The name of the page shown, as the tree writes it */
export function statusName(state: KnobState, tree: KnobPageGroup[]): string {
	return tree[state.type].pages[state.page[state.type]];
}

export function treeView(state: KnobState, tree: KnobPageGroup[]): TreeType[] {
	return tree.map((group, i) => {
		const current = i === state.type;
		const pages = current && group.pages.length > 1
			? group.pages.map((name, p) => ({
				name: name.trimEnd(),
				current: p === state.page[i],
				optional: group.optional?.includes(name) ?? false,
			}))
			: [];
		return {name: group.name, current, pages};
	});
}
