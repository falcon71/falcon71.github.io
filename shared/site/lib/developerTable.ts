/**
 * The tables of the aircraft developer pages (the SimVars and K events; the H events and LVars
 * are hand-written sections): a generated list of the site merged with its hand-written annotations. The component
 * DeveloperList.astro renders what this builds.
 */

export type ListName = 'simVarsWritten' | 'kEvents' | 'simVarsRead' | 'panelKeys';

export interface Annotation {
	meaning?: string;
	unit?: string;
	values?: string;
	sign?: string;
	requires?: string;
	notes?: string;
}

export interface Annotations {
	simVars?: Record<string, Annotation>;
	kEvents?: Record<string, Annotation>;
}

interface Written {
	name: string;
	valueTypes: string[];
	writeVia: { port: string; gated: boolean }[];
}

export interface Lists {
	simVarsWritten: Written[];
	kEvents: Written[];
	simVarsRead: { name: string; valueTypes: string[]; readVia: string[]; source: 'interface' | 'direct' | 'receiver' }[];
	panelKeys: { path: string; kind: string; values: string[]; default: string; inSample: boolean; trueSimVar?: string; min?: number; max?: number; whole?: boolean }[];
}

/** What narrows a table. The rows keep the order of `names` when it is given, else that of the generated list. */
export interface Filter {
	/** Only these names. A name the list does not have is an error. */
	names?: string[];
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

/**
 * @throws when a filter names something the list does not have, so that a page cannot silently show less than it says
 */
export function buildTable(list: ListName, lists: Lists, annotations: Annotations, filter: Filter = {}): Table {
	const simVarNote = (name: string): Annotation => annotations.simVars?.[name] ?? {};

	switch (list) {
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
			// No annotations: the keys of the panel.xml page are written by hand there
			const rows = select(lists.panelKeys, (e) => e.path, filter.names, list);
			return {
				columns: ['Key', 'Values', 'Default'],
				rows: rows.map((e) => [
					code(e.path),
					plain(valuesOfKey(e)),
					plain(e.default === '' ? '(empty)' : e.default),
				]),
			};
		}
	}
}

function valuesOfKey(key: Lists['panelKeys'][number]): string {
	switch (key.kind) {
		case 'string':
			return 'Text';
		case 'name':
			return 'Letters, digits and _';
		case 'number':
			if (key.min === undefined || key.max === undefined) throw new Error(`DeveloperList: the panel.xml key ${key.path} is a number without two limits`);
			return `${key.whole ? 'A whole number' : 'A number'} from ${key.min} to ${key.max}`;
		case 'boolean':
		case 'choice':
		case 'boolean-or-simvar':
			return sentence(key.values.join(', '), key.trueSimVar && `true = ${key.trueSimVar}.`);
		default:
			throw new Error(`DeveloperList: the panel.xml key ${key.path} has the kind "${key.kind}", which the table does not know`);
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
