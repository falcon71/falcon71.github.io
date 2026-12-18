/**
 * Wires the fields of every example screen of the page (`.kln-figure` with its `.kln-field` elements and the
 * `.kln-field-doc` explanations of its field list) to the help window, opens the explanation a link
 * `#screen-<id>--<field>` names, and opens the field lists for printing: imported once by the script of a site's
 * KlnScreen.astro.
 */
import { attachPopover, showPopover } from './popover';

// A text field is a span, a field drawn on a map is an SVG group
type FieldElement = HTMLElement | SVGElement;

function content(figure: HTMLElement, field: FieldElement): Node[] {
	const doc = figure.querySelector<HTMLElement>(`.kln-field-doc[data-field="${field.dataset.field}"]`)!;
	const head = document.createElement('div');
	head.className = 'kln-popover-head';
	// The chip repeats the field's screen text; an element drawn on a map has none, so it gets no chip
	if (!(field instanceof SVGElement)) {
		const chip = document.createElement('span');
		chip.className = 'kln-chip';
		chip.setAttribute('aria-hidden', 'true');
		chip.textContent = field.textContent!.trim();
		head.append(chip);
	}
	const title = document.createElement('strong');
	title.textContent = doc.dataset.title ?? '';
	head.append(title);
	const body = document.createElement('div');
	body.className = 'kln-popover-body';
	body.innerHTML = doc.querySelector('dd')!.innerHTML;
	return [head, body];
}

const options = { wide: true, prefer: 'below' as const };

for (const figure of document.querySelectorAll<HTMLElement>('.kln-figure')) {
	for (const field of figure.querySelectorAll<FieldElement>('.kln-field')) {
		// An element drawn on a map has no text, so a screen reader announces the explanation's title
		if (field instanceof SVGElement) {
			field.setAttribute('aria-label', figure.querySelector<HTMLElement>(`.kln-field-doc[data-field="${field.dataset.field}"]`)!.dataset.title ?? '');
		}
		attachPopover(field, () => content(figure, field), options, () => {
			history.replaceState(null, '', `#${figure.id}--${field.dataset.field}`);
		});
	}
}

// A link like #screen-<id>--<field> opens that field's explanation
function openFromHash() {
	const match = /^#(screen-.+)--([a-z0-9-]+)$/.exec(location.hash);
	const figure = match && document.getElementById(match[1]);
	const field = figure?.querySelector<FieldElement>(`.kln-field[data-field="${match![2]}"]`);
	if (!figure || !field) return;
	figure.scrollIntoView({ block: 'center' });
	showPopover(field, content(figure, field), { ...options, pin: true });
}

openFromHash();
addEventListener('hashchange', openFromHash);

// Print every field explanation: open the collapsed lists for the printout, then restore them
let closedLists: HTMLDetailsElement[] = [];
addEventListener('beforeprint', () => {
	closedLists = [...document.querySelectorAll<HTMLDetailsElement>('.kln-field-list:not([open])')];
	closedLists.forEach((d) => (d.open = true));
});
addEventListener('afterprint', () => closedLists.forEach((d) => (d.open = false)));
