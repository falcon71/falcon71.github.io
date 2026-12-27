/**
 * Fails the build, and the page in the dev server, when a page is missing from the sidebar. Such a page is built and
 * reached by its address, but no reader finds it. A page that stays out on purpose, as the overview page of a chapter
 * does, says so with `sidebar: hidden: true` in its front matter.
 *
 * Both sites run it as a route middleware of Starlight (`routeMiddleware` in their astro.config.mjs).
 */
import {defineRouteMiddleware} from '@astrojs/starlight/route-data';

/** The part of an entry of Starlight's sidebar that the check reads; `isCurrent` marks the link of the page itself. */
export type SidebarEntry =
	| {type: 'link'; isCurrent: boolean}
	| {type: 'group'; entries: SidebarEntry[]};

const holdsCurrent = (entries: SidebarEntry[]): boolean =>
	entries.some(entry => entry.type === 'link' ? entry.isCurrent : holdsCurrent(entry.entries));

/** The home page and the error page: every page links the first, and none the second. */
const NOT_LISTED = new Set(['', 'index', '404']);

/** What is wrong with the page of the given id, or null. */
export function missingFromSidebar(id: string, hidden: boolean, sidebar: SidebarEntry[]): string | null {
	if (NOT_LISTED.has(id) || hidden || holdsCurrent(sidebar)) return null;
	return `The page "${id}" is missing from the sidebar, so no reader finds it. Add it to the sidebar in astro.config.mjs, `
		+ 'or set "sidebar: hidden: true" in its front matter if it stays out on purpose.';
}

export const onRequest = defineRouteMiddleware(context => {
	const {id, entry, sidebar} = context.locals.starlightRoute;
	const problem = missingFromSidebar(id, entry.data.sidebar.hidden, sidebar);
	if (problem !== null) throw new Error(problem);
});
