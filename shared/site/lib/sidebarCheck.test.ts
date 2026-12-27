import {describe, expect, it, vi} from 'vitest';
import {missingFromSidebar, type SidebarEntry} from './sidebarCheck.ts';

// The generator's Vitest has no Starlight
vi.mock('@astrojs/starlight/route-data', () => ({defineRouteMiddleware: (handler: unknown) => handler}));

const link = (isCurrent: boolean): SidebarEntry => ({type: 'link', isCurrent});
const group = (...entries: SidebarEntry[]): SidebarEntry => ({type: 'group', entries});

describe('missingFromSidebar', () => {
	it('accepts a page that a group of any depth lists', () => {
		expect(missingFromSidebar('unit/power-on', false, [link(true)])).toBeNull();
		expect(missingFromSidebar('unit/power-on', false, [link(false), group(link(false), group(link(true)))])).toBeNull();
	});

	it('refuses a page that the sidebar does not list, and names it', () => {
		expect(missingFromSidebar('developers/rmi', false, [link(false), group(link(false))])).toContain('"developers/rmi"');
		expect(missingFromSidebar('developers/rmi', false, [])).toContain('"developers/rmi"');
	});

	it('accepts a page that is hidden on purpose, the home page and the error page', () => {
		expect(missingFromSidebar('developers', true, [group(link(false))])).toBeNull();
		expect(missingFromSidebar('', false, [])).toBeNull();
		expect(missingFromSidebar('index', false, [])).toBeNull();
		expect(missingFromSidebar('404', false, [])).toBeNull();
	});
});
