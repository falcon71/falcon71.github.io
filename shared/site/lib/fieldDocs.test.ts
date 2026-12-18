import {describe, expect, it} from 'vitest';
import {onlyFieldDocs} from './fieldDocs.ts';

describe('onlyFieldDocs', () => {
	const doc = (id: string, body: string) =>
		`<div class="kln-field-doc" data-field="${id}" data-title="T ${id}"><dt>T ${id}</dt><dd>${body}</dd></div>`;
	const ident = doc('ident', '<p>The <abbr class="kln-term">ident</abbr>.</p>');
	const rank = doc('rank', '<div><p>nested</p></div>');
	const name = doc('name', 'x');
	const html = `\n${ident}\n${rank}\n${name}\n`;

	it('keeps the explanations of the shown fields with everything inside them', () => {
		expect(onlyFieldDocs(html, new Set(['rank']), 'apt-1')).toBe(`\n${rank}\n`);
		expect(onlyFieldDocs(html, new Set(['ident', 'name']), 'apt-1')).toBe(`\n${ident}\n${name}\n`);
	});

	it('keeps everything when all are shown, and only the text before the first when none is', () => {
		expect(onlyFieldDocs(html, new Set(['ident', 'rank', 'name']), 'apt-1')).toBe(html);
		expect(onlyFieldDocs(html, new Set(), 'apt-1')).toBe('\n');
	});

	it('reads an explanation with the attributes the dev server adds', () => {
		const dev = '<div class="kln-field-doc" data-field="rank" data-title="Rank" data-astro-source-file="Field.astro"><dt>Rank</dt></div>';
		expect(onlyFieldDocs(ident + dev, new Set(['rank']), 'apt-1')).toBe(dev);
	});

	it('names the screen and the field when a shown field has no explanation in the HTML', () => {
		expect(() => onlyFieldDocs(html, new Set(['rank', 'surface']), 'apt-1'))
			.toThrow('screen apt-1: the rendered explanations have none of the field surface');
	});
});
