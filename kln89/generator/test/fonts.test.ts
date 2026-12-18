import fs from 'node:fs';
import path from 'node:path';
import {expect, it} from 'vitest';
import {fontFiles} from '../../../vendor/kln89/kln89/tools/font/font.mts';
import {SITE} from '../lib/paths.ts';

const FONTS = path.join(SITE, 'src', 'assets', 'fonts');

// npm run fonts writes these files with the font tool of the pin; after a pin move without it, the site would draw the
// glyphs of the old pin
it('the committed fonts are those the font tool of the pin makes', () => {
	const made = fontFiles();
	expect(made.map(f => f.fileName).sort()).toEqual(fs.readdirSync(FONTS).filter(f => f.endsWith('.ttf')).sort());
	for (const file of made) {
		expect(Buffer.from(file.data).equals(fs.readFileSync(path.join(FONTS, file.fileName))), file.fileName).toBe(true);
	}
});
