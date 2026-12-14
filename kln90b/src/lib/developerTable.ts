/**
 * The tables of the aircraft developer pages: a generated list (src/data/developers/generated/) merged with the hand-written
 * annotations (src/data/developers/annotations.json). The component DeveloperList.astro renders what this builds.
 */

export type ListName = 'hEvents' | 'lvars' | 'simVarsWritten' | 'kEvents' | 'simVarsRead' | 'panelKeys';

export interface Annotation {
	meaning?: string;
	unit?: string;
	values?: string;
	sign?: string;
	requires?: string;
	notes?: string;
	replacement?: string;
}

export interface Annotations {
	hEvents?: Record<string, Annotation>;
	lvars?: Record<string, Annotation>;
	simVars?: Record<string, Annotation>;
	kEvents?: Record<string, Annotation>;
	panelKeys?: Record<string, Annotation>;
}

interface Written {
	name: string;
	valueTypes: string[];
	writeVia: { port: string; gated: boolean }[];
}

export interface Lists {
	hEvents: { name: string; group: string }[];
	lvars: (Written & { direction: 'written' | 'read' | 'both'; readVia: string[]; deprecated: boolean })[];
	simVarsWritten: Written[];
	kEvents: Written[];
	simVarsRead: { name: string; valueTypes: string[]; readVia: string[]; source: 'interface' | 'direct' | 'receiver' }[];
	panelKeys: { path: string; kind: string; values: string[]; default: string; inSample: boolean; trueSimVar?: string }[];
}

/** What narrows a table. The rows keep the order of `names` when it is given, else that of the generated list. */
export interface Filter {
	/** Only these names. For H events, with or without the `H:` prefix. A name the list does not have is an error. */
	names?: string[];
	/** H events: only this group (`MENU`). */
	group?: string;
	/** LVars: only the ones the unit writes, reads or both. */
	direction?: 'written' | 'read' | 'both';
	/** SimVars the unit reads: through a port (`interface`), by a plain call (`direct`) or only in its receiver model. */
	source?: 'interface' | 'direct' | 'receiver';
}

export interface Cell {
	text: string;
	code?: boolean;
}

export interface Table {
	columns: string[];
	rows: Cell[][];
}

const plain = (text: string): Cell => ({ text });
const code = (text: string): Cell => ({ text, code: true });

const sentence = (...parts: (string | undefined)[]): string =>
	parts
		.map((part) => part?.trim() ?? '')
		.filter((part) => part !== '')
		.join(' ');

const typeAndUnit = (types: string[], unit?: string): string => [types.join(', '), unit?.trim()].filter(Boolean).join(', ');

const valuesAndSign = (note: Annotation): string => sentence(note.values, note.sign);

/** Whether Output.WriteGPSSimVars decides if the unit writes the SimVar. */
function gatedText(via: { gated: boolean }[]): string {
	if (via.length === 0) return '';
	if (via.every((v) => v.gated)) return 'Yes';
	if (via.every((v) => !v.gated)) return 'No';
	return 'Partly';
}

const DIRECTION_TEXT = { written: 'Unit writes', read: 'Unit reads', both: 'Both' };

/**
 * @throws when a filter names something the list does not have, so that a page cannot silently show less than it says
 */
export function buildTable(list: ListName, lists: Lists, annotations: Annotations, filter: Filter = {}): Table {
	const simVarNote = (name: string): Annotation => annotations.simVars?.[name] ?? {};

	switch (list) {
		case 'hEvents': {
			const rows = select(
				lists.hEvents.filter((e) => filter.group === undefined || e.group === filter.group),
				(e) => e.name,
				filter.names?.map((n) => n.replace(/^H:/, '')),
				list,
			);
			const showGroup = filter.group === undefined;
			return {
				columns: ['Event', ...(showGroup ? ['Group'] : []), 'Meaning'],
				rows: rows.map((e) => [
					code(`H:${e.name}`),
					...(showGroup ? [plain(e.group)] : []),
					plain(sentence(annotations.hEvents?.[e.name]?.meaning, annotations.hEvents?.[e.name]?.requires, annotations.hEvents?.[e.name]?.notes)),
				]),
			};
		}
		case 'lvars': {
			const rows = select(
				lists.lvars.filter((e) => filter.direction === undefined || e.direction === filter.direction),
				(e) => e.name,
				filter.names,
				list,
			);
			return {
				columns: ['LVar', 'Type and unit', 'Values', 'Direction', 'Meaning'],
				rows: rows.map((e) => {
					const note = annotations.lvars?.[e.name] ?? {};
					const deprecated = e.deprecated ? sentence('Deprecated.', note.replacement && `Use ${note.replacement}.`) : undefined;
					return [
						code(e.name),
						plain(typeAndUnit(e.valueTypes, note.unit)),
						plain(valuesAndSign(note)),
						plain(DIRECTION_TEXT[e.direction]),
						plain(sentence(deprecated, note.meaning, note.requires, note.notes)),
					];
				}),
			};
		}
		case 'simVarsWritten':
		case 'kEvents': {
			const rows = select(lists[list], (e) => e.name, filter.names, list);
			return {
				columns: [list === 'kEvents' ? 'K event' : 'SimVar', 'Type and unit', 'Values', 'Gated by Output.WriteGPSSimVars', 'Meaning'],
				rows: rows.map((e) => {
					const note = (list === 'kEvents' ? annotations.kEvents?.[e.name] : simVarNote(e.name)) ?? {};
					return [
						code(e.name),
						plain(typeAndUnit(e.valueTypes, note.unit)),
						plain(valuesAndSign(note)),
						plain(gatedText(e.writeVia)),
						plain(sentence(note.meaning, note.requires, note.notes)),
					];
				}),
			};
		}
		case 'simVarsRead': {
			const rows = select(
				lists.simVarsRead.filter((e) => filter.source === undefined || e.source === filter.source),
				(e) => e.name,
				filter.names,
				list,
			);
			return {
				columns: ['SimVar', 'Type and unit', 'Values', 'Meaning'],
				rows: rows.map((e) => {
					const note = simVarNote(e.name);
					return [
						code(e.name),
						plain(typeAndUnit(e.valueTypes, note.unit)),
						plain(valuesAndSign(note)),
						plain(sentence(note.meaning, note.requires, note.notes)),
					];
				}),
			};
		}
		case 'panelKeys': {
			const rows = select(lists.panelKeys, (e) => e.path, filter.names, list);
			return {
				columns: ['Key', 'Values', 'Default', 'Meaning'],
				rows: rows.map((e) => {
					const note = annotations.panelKeys?.[e.path] ?? {};
					const values =
						e.kind === 'string'
							? note.values?.trim() || 'Text'
							: sentence(e.values.join(', '), e.trueSimVar && `true = ${e.trueSimVar}.`, note.values);
					return [
						code(e.path),
						plain(values),
						plain(e.default === '' ? '(empty)' : e.default),
						plain(sentence(note.meaning, note.requires, note.notes)),
					];
				}),
			};
		}
	}
}

/** The entries, narrowed to the names of the filter and in their order. */
function select<T>(entries: T[], nameOf: (entry: T) => string, names: string[] | undefined, list: string): T[] {
	if (names === undefined) return entries;
	const byName = new Map(entries.map((entry) => [nameOf(entry), entry]));
	return names.map((name) => {
		const entry = byName.get(name);
		if (entry === undefined) throw new Error(`DeveloperList: the list "${list}" has no entry "${name}" under this filter`);
		return entry;
	});
}

/** A piece of annotation text: `code` when it is a generated name (an `L:`, `H:` or `K:` name or a panel.xml key path). */
export interface Segment {
	text: string;
	code: boolean;
}

/** One panel.xml key as the page shows it under its own heading (DeveloperKeys.astro). */
export interface KeyEntry {
	path: string;
	/** The id of the heading: the path in lower case without the dots, as the heading slugger of the site writes it. */
	id: string;
	/** The values as written in the file, to be shown in code formatting. Empty for a free text key. */
	values: string[];
	/** The SimVar `true` stands for (`Input.HeadingInput`), shown in code formatting. */
	trueSimVar?: string;
	/** What follows the values: the description of a free text value or the annotation's note on the values. */
	valuesNote: Segment[];
	default: string;
	/** The meaning and what the key requires, from the annotations. */
	text: Segment[];
}

/** Splits `text` at every generated name, so that a page can show those in code formatting. Other text stays as it is. */
export function markNames(text: string, names: string[]): Segment[] {
	if (text === '') return [];
	const escaped = [...new Set(names)].sort((a, b) => b.length - a.length).map((n) => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
	const pattern = new RegExp(`(?<![A-Za-z0-9_.:])(?:${escaped.join('|')})(?![A-Za-z0-9_])`, 'g');
	const segments: Segment[] = [];
	let last = 0;
	for (const match of text.matchAll(pattern)) {
		if (match.index > last) segments.push({ text: text.slice(last, match.index), code: false });
		segments.push({ text: match[0], code: true });
		last = match.index + match[0].length;
	}
	if (last < text.length) segments.push({ text: text.slice(last), code: false });
	return segments;
}

/**
 * The panel.xml keys for a page that gives each its own heading. Same data and annotations as the table of `panelKeys`;
 * the names of the generated lists in the annotation text are marked for code formatting.
 * @throws when `names` names a key the list does not have
 */
export function buildKeyEntries(lists: Lists, annotations: Annotations, names?: string[]): KeyEntry[] {
	const known = [
		...lists.lvars.map((e) => e.name),
		...lists.hEvents.map((e) => `H:${e.name}`),
		...lists.kEvents.map((e) => e.name),
		...lists.panelKeys.map((e) => e.path),
	];
	return select(lists.panelKeys, (e) => e.path, names, 'panelKeys').map((e) => {
		const note = annotations.panelKeys?.[e.path] ?? {};
		const free = e.kind === 'string';
		return {
			path: e.path,
			id: e.path.toLowerCase().replace(/[^a-z0-9]/g, ''),
			values: free ? [] : e.values,
			trueSimVar: free ? undefined : e.trueSimVar,
			valuesNote: markNames(free ? note.values?.trim() || 'Text' : (note.values?.trim() ?? ''), known),
			default: e.default === '' ? '(empty)' : e.default,
			text: markNames(sentence(note.meaning, note.requires, note.notes), known),
		};
	});
}
