/**
 * Wires every term of the page (`.kln-term`, its explanation in `data-tip`) to the help window: imported once by the
 * script of a site's Term.astro.
 */
import { attachPopover } from './popover';

for (const term of document.querySelectorAll<HTMLElement>('.kln-term')) {
	attachPopover(term, () => [document.createTextNode(term.dataset.tip ?? '')]);
}
