// The rules of the page links that no unit decides, over chapters written to a temporary folder. Each site tests its own
// page tree with its plugin.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {afterAll, beforeAll, describe, expect, it, vi} from 'vitest';
import {createPageLinks} from './pageLinks.ts';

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

/** What the plugin needs of github-slugger, which shared code cannot import */
class Slugger {
	private readonly seen = new Map<string, number>();

	slug(value: string): string {
		const base = value.toLowerCase().replace(/[^a-z0-9 -]/g, '').replace(/ /g, '-');
		const count = this.seen.get(base) ?? 0;
		this.seen.set(base, count + 1);
		return count === 0 ? base : `${base}-${count}`;
	}
}

let docsDir: string;
beforeAll(() => {
	docsDir = fs.mkdtempSync(path.join(os.tmpdir(), 'page-links-'));
	fs.mkdirSync(path.join(docsDir, 'pages'));
	fs.writeFileSync(path.join(docsDir, 'pages', 'nav.mdx'), 'Text.\n\n## NAV 1: first\n\nNAV 9 in the text.\n\n### NAV 2: second ##\n\n## Big NAV 2: whole\n');
	fs.writeFileSync(path.join(docsDir, 'pages', 'dt.md'), '## D/T 1: times\n');
});
afterAll(() => fs.rmSync(docsDir, {recursive: true, force: true}));

const PAGE_TYPES = [
	{name: 'NAV', pages: ['NAV 1', 'NAV 2', 'NAV 3']}, {name: 'D/T', pages: ['D/T 1', 'D/T 2']},
	{name: 'REF', pages: ['REF']}, {name: 'SET', pages: ['SET 1', 'SET 2']},
];

/** Runs the plugin on the nodes as the given file under the docs, and returns the tree */
function run(children: Node[], {file = 'operation/other.mdx', fullScreen = undefined as Record<string, string> | undefined} = {}): Node {
	const tree: Node = {type: 'root', children};
	createPageLinks({docsDir, pageTypes: PAGE_TYPES, fullScreen, Slugger})({base: '/manual'})(tree, {path: path.join(docsDir, file)});
	return tree;
}

/** The links of a tree as [text, url] */
function linksOf(tree: Node): [string, string][] {
	const found: [string, string][] = [];
	const visit = (n: Node) => {
		if (n.type === 'link') found.push([n.children!.map(c => c.value).join(''), n.url!]);
		n.children?.forEach(visit);
	};
	visit(tree);
	return found;
}

const NAV_1 = '/manual/pages/nav/#nav-1-first';

describe('createPageLinks', () => {
	it('reads the headings of a chapter from its file, .mdx and .md, at every depth', () => {
		expect(linksOf(run([paragraph(text('NAV 1, NAV 2 and D/T 1.'))]))).toEqual([
			['NAV 1', NAV_1], ['NAV 2', '/manual/pages/nav/#nav-2-second'], ['D/T 1', '/manual/pages/dt/#dt-1-times'],
		]);
	});

	it('links the chapter for a page without a heading, leaves one without a chapter plain, and warns of each once', () => {
		const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
		try {
			expect(linksOf(run([paragraph(text('NAV 3, SET 1 and SET 1.')), paragraph(text('SET 1.'))]))).toEqual([['NAV 3', '/manual/pages/nav/']]);
			expect(warn.mock.calls.map(c => c[0])).toEqual([
				'[page links] pages/nav has no heading for "NAV 3", linking the chapter',
				'[page links] no chapter pages/set for "SET 1"',
			]);
		} finally {
			warn.mockRestore();
		}
	});

	it('links a page once in a section and again after the next heading', () => {
		expect(linksOf(run([
			paragraph(text('NAV 1, then NAV 1.')), paragraph(text('NAV 1.')), heading(2, 'Another section'), paragraph(text('NAV 1.')),
		]))).toEqual([['NAV 1', NAV_1], ['NAV 1', NAV_1]]);
	});

	it('does not link a chapter to itself, but to the sections of its pages', () => {
		expect(linksOf(run([heading(2, 'Overview'), paragraph(text('The NAV pages, and NAV 1.'))], {file: 'pages/nav.mdx'})))
			.toEqual([['NAV 1', NAV_1]]);
	});

	it('leaves headings, links and code alone', () => {
		const children: Node[] = [
			heading(2, 'After NAV 1'),
			paragraph({type: 'link', url: '/elsewhere/', children: [text('NAV 1')]}, {type: 'inlineCode', value: 'NAV 1'}),
			{type: 'code', value: 'NAV 1'},
		];
		expect(run(structuredClone(children))).toEqual({type: 'root', children});
	});

	it('links inside other nodes, such as emphasis in a list', () => {
		const item: Node = {type: 'listItem', children: [paragraph({type: 'strong', children: [text('NAV 1')]})]};
		expect(linksOf(run([{type: 'list', children: [item]}]))).toEqual([['NAV 1', NAV_1]]);
	});

	it('takes the first word of a full-screen page from its name, in either case of its first letter', () => {
		const fullScreen = {'Big NAV 2': 'NAV'};
		expect(linksOf(run([paragraph(text('Big NAV 2 shows more.'))], {fullScreen}))).toEqual([['Big NAV 2', '/manual/pages/nav/#big-nav-2-whole']]);
		expect(linksOf(run([paragraph(text('The big NAV 2, Big NAV 1.'))], {fullScreen}))).toEqual([]);
		expect(linksOf(run([paragraph(text('The big NAV 1.'))]))).toEqual([['NAV 1', NAV_1]]);
	});
});
