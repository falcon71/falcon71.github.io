/**
 * Links every page name of the KLN 89 in the text to that page in the page reference ("NAV 1", "SET 10", "the APT
 * pages"); see shared/site/lib/pageLinks.ts.
 */
import { fileURLToPath } from 'node:url';
import GithubSlugger from 'github-slugger';
import { createPageLinks } from '../../../shared/site/lib/pageLinks';
import { offKnobTree, pageTree } from '../data/pageTree';

export default createPageLinks({
	docsDir: fileURLToPath(new URL('../content/docs/', import.meta.url)),
	pageTypes: [...pageTree, ...offKnobTree],
	Slugger: GithubSlugger,
});
