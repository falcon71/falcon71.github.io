// The HTML of a generated screen of the KLN 89's display: its text rows in the fonts of the cells' looks, the shifted
// grid and the map of NAV 4, and the page bar. kln-screen.css places them on the dot grid.
import {COLUMNS, ROWS} from './display';
import type {CellLook, Grid, ScreenCapture} from './screenFile';

/** Text rows of a capture, 0 to 3 from the top, both inclusive. */
export interface RowRange {
	first: number;
	last: number;
}

/** The part of the display that an excerpt shows, in units of kln-screen.css (a text row is 54 units high). */
export interface ExcerptWindow {
	top: number;
	height: number;
}

// The height of a text row in units: 9 dot rows of 6
const ROW_UNITS = 54;

/** The page bar's glyph in the font of the cells */
const PAGE_BAR_GLYPH = '\uE000';

/** The font of each look, as a class; the normal font needs none */
const LOOK_CLASS: Record<CellLook, string | undefined> = {
	'.': undefined, b: undefined,
	I: 'kln89-reverse', i: 'kln89-reverse',
	U: 'kln89-underline', c: 'kln89-underline',
	u: 'kln89-underline-only',
};
/** The looks that flash on the unit */
const FLASHING: ReadonlySet<CellLook> = new Set(['b', 'i', 'c']);

interface Segment {
	text: string;
	look: CellLook;
	field?: string;
}

/**
 * The rows that `<KlnScreen rows>` names: one row "3" or consecutive rows "1-2", numbered from 1 at the top text row.
 * @param screen the screen's id for the messages
 * @throws Error `screen <screen>: rows="<value>" ...` for any other value, a row the display does not have, or a screen
 * with a map
 */
export function parseRows(value: string, c: ScreenCapture, screen: string): RowRange {
	const fail = (message: string): never => {
		throw new Error(`screen ${screen}: rows="${value}" ${message}`);
	};
	if (c.map !== null || c.mapFields.length > 0) fail('cannot be used on a screen with a map');
	const m = /^([1-9]\d*)(?:-([1-9]\d*))?$/.exec(value);
	if (m === null) fail('takes one text row, e.g. "1", or consecutive rows from the upper to the lower, e.g. "1-2"');
	const first = Number(m![1]);
	const last = m![2] === undefined ? first : Number(m![2]);
	if (last < first) fail('is wrong: a range runs from the upper row to the lower, e.g. "1-2"');
	if (last > ROWS) fail(`is wrong: the screen has the text rows 1 to ${ROWS}`);
	return {first: first - 1, last: last - 1};
}

/** The window onto the display that shows the rows of an excerpt: the text rows touch, so it is exactly their rows. */
export function excerptWindow(rows: RowRange): ExcerptWindow {
	return {top: ROW_UNITS * rows.first, height: ROW_UNITS * (rows.last - rows.first + 1)};
}

/** The `documented` text fields of a capture that have a part on the rows. */
export function fieldsOnRows(c: ScreenCapture, documented: ReadonlySet<string>, rows: RowRange): Set<string> {
	return new Set([...c.fields]
		.filter(([id, parts]) => documented.has(id) && parts.some(p => p.row >= rows.first && p.row <= rows.last))
		.map(([id]) => id));
}

/** Whether a cell that is drawn flashes on the unit: on the shown rows of an excerpt, or anywhere on the text rows and the shifted grid. */
export function hasFlash(c: ScreenCapture, rows?: RowRange): boolean {
	const masks = rows ? c.mask.slice(rows.first, rows.last + 1) : [...c.mask, ...(c.map?.mask ?? [])];
	return masks.some(row => row.some(look => FLASHING.has(look)));
}

// The start tag of a field explanation as Field.astro writes it
const FIELD_DOC = /<div\b[^>]*\bclass="kln-field-doc"[^>]*>/g;
const DATA_FIELD = /\sdata-field="([^"]*)"/;

/**
 * The rendered field explanations (the HTML of the <Field> elements of a fields.mdx, one after the other) with only
 * those of the `shown` fields.
 * @param screen the screen's name for the messages
 * @throws Error when a shown field has no explanation in the HTML: the markup of Field.astro changed
 */
export function onlyFieldDocs(html: string, shown: ReadonlySet<string>, screen: string): string {
	const starts = [...html.matchAll(FIELD_DOC)];
	let out = html.slice(0, starts[0]?.index ?? html.length);
	const found = new Set<string>();
	starts.forEach((m, i) => {
		const id = DATA_FIELD.exec(m[0])?.[1];
		const end = starts[i + 1]?.index ?? html.length;
		if (id !== undefined && shown.has(id)) {
			found.add(id);
			out += html.slice(m.index, end);
		}
	});
	const missing = [...shown].filter(id => !found.has(id));
	if (missing.length > 0) {
		throw new Error(`screen ${screen}: the rendered explanations have none of the field ${missing.join(', ')}; the markup of Field.astro changed`);
	}
	return out;
}

const escapeHtml = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * The rows of one grid as segments: consecutive cells with the same look and field form one. A field that is not
 * `documented` is plain text; a row outside `shown` is blank.
 */
function gridSegments(c: ScreenCapture, grid: Grid, documented: ReadonlySet<string>, shown?: RowRange): Segment[][] {
	const source = grid === 'text' ? c : c.map!;
	const fieldAt = new Map<string, string>();
	for (const [id, parts] of c.fields) {
		if (!documented.has(id)) continue;
		for (const part of parts) {
			if (part.grid === grid) for (let col = part.from; col < part.to; col++) fieldAt.set(`${part.row}:${col}`, id);
		}
	}
	return source.text.map((text, row) => {
		const hidden = shown !== undefined && (row < shown.first || row > shown.last);
		const chars = Array.from(text);
		const segments: Segment[] = [];
		for (let col = 0; col < COLUMNS; col++) {
			const cell: Segment = hidden ? {text: ' ', look: '.'} : {text: chars[col], look: source.mask[row][col], field: fieldAt.get(`${row}:${col}`)};
			const last = segments[segments.length - 1];
			if (last && last.look === cell.look && last.field === cell.field) last.text += cell.text;
			else segments.push(cell);
		}
		return segments;
	});
}

// Built as a string: whitespace is significant on the screen, so no template formatting may leak into it.
function segmentHtml(s: Segment): string {
	const text = escapeHtml(s.text);
	const cls = [LOOK_CLASS[s.look], FLASHING.has(s.look) && 'kln-flash', s.field !== undefined && 'kln-field'].filter(Boolean).join(' ');
	if (s.field !== undefined) return `<span class="${cls}" tabindex="0" data-field="${s.field}">${text}</span>`;
	return cls ? `<span class="${cls}">${text}</span>` : text;
}

function layerHtml(cls: string, rows: Segment[][]): string {
	return `<div class="${cls}">${rows.map(row => `<span class="kln-row">${row.map(segmentHtml).join('')}</span>`).join('')}</div>`;
}

// The group of a map element as the generator writes it (its data-draw is escaped, so it holds no ">")
const MAP_ELEMENT = /<g data-field="([^"]*)"([^>]*) data-box="(\d+) (\d+) (\d+) (\d+)">/;
const MAP_GROUP_TAG = /<g\b[^>]*>/g;

/**
 * The SVG of the map, stretched over its place on the display, with each element of a `documented` field made a field
 * like the text fields: focusable, with a transparent hit area of its box as the first child, so that pointing
 * anywhere in the box hits it. A map with fields is a labeled group, since its fields must stay reachable; one without
 * is hidden from assistive technology.
 * @throws Error when a group of the SVG is not in the form the generator writes, or a documented map field has no group.
 * Either would silently leave elements unexplained.
 */
function mapHtml(svg: string, mapFields: readonly string[], documented: ReadonlySet<string>): string {
	const seen = new Set<string>();
	let hasFields = false;
	const html = svg.trimEnd().replace(/^<svg\b/, '<svg preserveAspectRatio="none"').replace(MAP_GROUP_TAG, tag => {
		const m = MAP_ELEMENT.exec(tag);
		if (m === null || m[0] !== tag) throw new Error(`the map has an element the site cannot read, the generator's format changed: ${tag}`);
		const [group, field, rest, x, y, w, h] = m;
		seen.add(field);
		if (!documented.has(field)) return group;
		hasFields = true;
		return `<g class="kln-field" tabindex="0" role="img" data-field="${field}"${rest} data-box="${x} ${y} ${w} ${h}">` +
			`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="transparent"/>`;
	});
	for (const field of mapFields) {
		if (documented.has(field) && !seen.has(field)) throw new Error(`the map has no element of the map field ${field}`);
	}
	const access = hasFields ? 'role="group" aria-label="Map"' : 'aria-hidden="true"';
	return `<div class="kln-map" ${access}>${html}</div>`;
}

/**
 * The inner HTML of the display: the map first, so that the text is drawn over it, then the text rows, the shifted grid
 * of the map's text and the page bar. A field that is not `documented` is drawn as plain text, and so is an element of
 * the map. An excerpt (`rows`) draws the other rows blank, so that they hold no field, and no page bar.
 * @param map the SVG of the map, which a screen with a map needs
 * @throws Error for a screen with a map but no `map`, and see mapHtml
 */
export function screenHtml(c: ScreenCapture, documented: ReadonlySet<string>, map?: string, rows?: RowRange): string {
	let html = '';
	if (c.map !== null) {
		if (map === undefined) throw new Error('the screen has a map, but no SVG of it was given');
		html += mapHtml(map, c.mapFields, documented);
	}
	html += layerHtml('kln-text', gridSegments(c, 'text', documented, rows));
	if (c.map !== null) html += layerHtml('kln-text kln-text-shifted', gridSegments(c, 'map', documented, rows));
	if (c.pageBar !== null && rows === undefined) {
		html += `<span class="kln-page-bar" style="--bar: ${c.pageBar}" aria-hidden="true">${PAGE_BAR_GLYPH}</span>`;
	}
	return html;
}
