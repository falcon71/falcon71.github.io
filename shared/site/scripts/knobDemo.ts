/**
 * Runs one pair of knobs of the knob demo. A click on a half of a knob, or Enter or Space on it, turns the knob one step:
 * its grip turns, the label of the selected page type lights up, the tree opens that page type, and the site shows the
 * page in its own drawing of the display.
 *
 * It finds in the root element: the halves (`.kln-knob-hit` with `data-knob` and `data-dir`, components/KnobHalves.astro),
 * the grips (`data-grip`, "outer" or "inner"; more than one part may turn with a knob), the labels of the page types in
 * the order of the outer knob (`data-label`), and the tree with its live region (components/KnobTree.astro).
 */
import {initialState, statusName, treeView, turn, type Knob, type KnobPageGroup} from '../lib/knobDemo.ts';

export interface KnobDemoOptions {
	tree: KnobPageGroup[];
	/** The index of the page type shown first */
	start: number;
	/** Shows the page in the site's display: at the start and after each turn */
	show(page: string, type: number): void;
}

/** Degrees a knob's grip turns per step, so that a click is seen to turn the knob */
const GRIP_STEP = 12;

function item(name: string, classes: Record<string, boolean>): HTMLLIElement {
	const li = document.createElement('li');
	for (const [c, on] of Object.entries(classes)) li.classList.toggle(c, on);
	const span = document.createElement('span');
	span.className = 'kln-tree-name';
	span.textContent = name;
	li.append(span);
	return li;
}

export function mountKnobDemo(root: Element, {tree, start, show}: KnobDemoOptions): void {
	let state = initialState(tree, start);
	const angle = {outer: 0, inner: 0};
	const labels = root.querySelectorAll('[data-label]');
	const list = root.querySelector('.kln-tree')!;
	const live = root.querySelector('[data-live]')!;

	const render = () => {
		const name = statusName(state, tree);
		show(name, state.type);
		live.textContent = name.trimEnd();
		labels.forEach((label, i) => label.classList.toggle('is-current', i === state.type));
		list.replaceChildren(...treeView(state, tree).map(type => {
			const li = item(type.name, {'is-current': type.current});
			if (type.pages.length > 0) {
				const pages = document.createElement('ul');
				pages.className = 'kln-tree-pages';
				pages.append(...type.pages.map(p => item(p.name, {'is-current': p.current, 'is-optional': p.optional})));
				li.append(pages);
			}
			return li;
		}));
	};

	const act = (hit: Element) => {
		const knob = hit.getAttribute('data-knob') as Knob;
		const dir = Number(hit.getAttribute('data-dir')) as 1 | -1;
		state = turn(state, tree, knob, dir);
		angle[knob] += dir * GRIP_STEP;
		for (const grip of root.querySelectorAll<SVGElement>(`[data-grip="${knob}"]`)) grip.style.transform = `rotate(${angle[knob]}deg)`;
		render();
	};

	for (const hit of root.querySelectorAll<SVGElement>('.kln-knob-hit')) {
		hit.addEventListener('click', () => act(hit));
		// A fast double click turns twice and must not select text around the drawing
		hit.addEventListener('mousedown', e => {
			if (e.detail > 1) e.preventDefault();
		});
		hit.addEventListener('keydown', e => {
			if (e.key !== 'Enter' && e.key !== ' ') return;
			e.preventDefault();
			act(hit);
		});
	}
	render();
}
