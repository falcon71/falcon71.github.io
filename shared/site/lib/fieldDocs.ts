// The field explanations of a screen as the site renders them, reduced to those of some fields: a site's FieldDocs
// component uses it for an excerpt of some rows, whose list leaves out the fields of the other rows. No imports.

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
