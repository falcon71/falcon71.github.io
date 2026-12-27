/**
 * Links every page name of the KLN 90B in the text to that page in the page reference ("NAV 1", "the VOR page", "the
 * APT pages", "Super NAV 5"); see shared/site/lib/pageLinks.ts.
 */
import { fileURLToPath } from 'node:url';
import GithubSlugger from 'github-slugger';
import { createPageLinks } from '../../../shared/site/lib/pageLinks';
import { leftTree, offKnobTree, rightTree } from '../data/pageTree';

export default createPageLinks({
	docsDir: fileURLToPath(new URL('../content/docs/', import.meta.url)),
	pageTypes: [...leftTree, ...rightTree, ...offKnobTree],
	// No knob reaches them; they are NAV pages shown on the whole screen, with sections of their own in the NAV chapter
	fullScreen: { 'Super NAV 1': 'NAV', 'Super NAV 5': 'NAV' },
	Slugger: GithubSlugger,
});
