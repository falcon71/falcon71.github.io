import {describe, expect, it} from 'vitest';
import remarkPageLinks from '../plugins/remarkPageLinks.ts';

interface Node {
	type: string;
	value?: string;
	depth?: number;
	url?: string;
	children?: Node[];
}

const text = (value: string): Node => ({type: 'text', value});
const heading = (depth: number, value: string): Node => ({type: 'heading', depth, children: [text(value)]});
const paragraph = (...children: Node[]): Node => ({type: 'paragraph', children});

// Chapters of the tests' own, so that no test depends on the wording of the manual's
const CHAPTERS: Record<string, string[]> = {
	apt: ['apt-1-first', 'apt-8-eighth'],
	act: ['act-pages-of-the-active-waypoint'],
	usr: ['usr-0-nothing', 'usr-1-first'],
	oth: ['oth-1-first', 'oth-12-twelfth'],
	alt: ['alt-1-first', 'alt-2-second'],
	set: ['set-10-tenth'],
};

/** Runs the plugin on the given nodes as the given file under the docs and returns the links as [text, url]. */
function links(children: Node[], file = 'operation/other.mdx'): [string, string][] {
	const tree: Node = {type: 'root', children};
	const docs = new URL('../content/docs/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
	const anchors = (chapter: string) => chapter in CHAPTERS ? new Set(CHAPTERS[chapter]) : null;
	remarkPageLinks({base: '/kln89', anchors})(tree, {path: `${docs}${file}`});
	const found: [string, string][] = [];
	const visit = (n: Node) => {
		if (n.type === 'link') found.push([n.children!.map(c => c.value).join(''), n.url!]);
		else n.children?.forEach(visit);
	};
	visit(tree);
	return found;
}

const on = (s: string) => links([paragraph(text(s))]);

describe('remarkPageLinks', () => {
	it('links a numbered page to its heading, written with the space or without', () => {
		expect(on('APT 8 loads it.')).toEqual([['APT 8', '/kln89/pages/apt/#apt-8-eighth']]);
		expect(on('It shows OTH12.')).toEqual([['OTH12', '/kln89/pages/oth/#oth-12-twelfth']]);
		expect(on('USR 0 asks.')).toEqual([['USR 0', '/kln89/pages/usr/#usr-0-nothing']]);
	});

	it('links the pages of the ALT button, which no knob reaches', () => {
		expect(on('Press it for ALT 2.')).toEqual([['ALT 2', '/kln89/pages/alt/#alt-2-second']]);
		expect(on('It opens the ALT pages.')).toEqual([['ALT pages', '/kln89/pages/alt/']]);
	});

	it('links a page type to its chapter, and a page whose chapter has no heading for it', () => {
		expect(on('Turn to the APT pages.')).toEqual([['APT pages', '/kln89/pages/apt/']]);
		expect(on('Turn to ACT 3.')).toEqual([['ACT 3', '/kln89/pages/act/']]);
	});

	it('leaves alone what is no page of the unit', () => {
		expect(on('APT 9, OTH 13, ALT 3, NAV 5, Super NAV 5, D/T 2, the REF page and the MSG page')).toEqual([]);
		expect(on('One page, two pages, the ALT button, a page of its own.')).toEqual([]);
	});

	it('leaves a page plain whose chapter does not exist', () => {
		expect(on('Turn to CAL 1 and the FPL pages.')).toEqual([]);
	});

	it('links a page once in a section, and not in the section that describes it', () => {
		expect(on('APT 1, then APT 1.')).toHaveLength(1);
		expect(links([heading(2, 'APT 1: first'), paragraph(text('This is APT 1.'))], 'pages/apt.mdx')).toEqual([]);
	});

	it('does not link a page in a section on another page of the manual that describes it, but links its neighbor', () => {
		expect(links([heading(2, 'ALT 1: first'), paragraph(text('ALT 1 comes before ALT 2.'))]))
			.toEqual([['ALT 2', '/kln89/pages/alt/#alt-2-second']]);
	});

	it('does not take the heading of a page for that of another whose number begins alike', () => {
		expect(on('Turn to SET 1.')).toEqual([['SET 1', '/kln89/pages/set/']]);
		expect(on('Turn to SET 10.')).toEqual([['SET 10', '/kln89/pages/set/#set-10-tenth']]);
	});
});
