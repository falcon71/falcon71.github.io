# Package nav-pages (8)

The NAV chapter. Needs navigation. Researcher and writer: Sonnet. Reviewer: Opus. `kln90b/docs/plan/nav-pages.md`
says how the KLN 90B's chapter is built. Kept at the KLN 90B's size: the map and its menu are the unit's own.

## NAV chapter (`pages/nav`)

Made from `kln90b/src/content/docs/pages/nav.mdx` and the flight times of `pages/dt.mdx`. The pages hold other
things than the KLN 90B's pages of the same number, so each section of the KLN 90B chapter is taken to the page
that has its content.

| Page | Pointer (`vendor/kln89/kln89/src/`) | From the KLN 90B chapter |
| --- | --- | --- |
| NAV 1 | `pages/Nav1Page.tsx`, `controls/displays/DeviationIndicator.tsx` | the navigation to the active waypoint; the line for VNAV is VNAV's topic |
| NAV 2 | `pages/Nav2Page.tsx` | the present position; saving it is User waypoints' task |
| NAV 3 | `pages/Nav3Page.tsx`, `data/FlightTimer.ts` | the times of the flight, from the D/T chapter; the flight timer and its rule are owned here; the time zone links `/kln89/pages/set/#the-time-zone` (planned) |
| NAV 4 | `pages/Nav4Page.tsx`, `pages/Nav4Menu.tsx`, `controls/map/`, `data/Nav4Geometry.ts`, `data/MapRanges.ts` | the map: the KLN 90B's sections on its map page, without the page that uses the whole screen; the range scale, the orientations, the menu and its selections, the scan through FPL 0, what the map shows on an approach and on an arc (links to those pages) |

The safe altitudes and the altitude fields of the KLN 90B chapter belong to the ALT chapter (package vnav-alerts);
they are not written here.

## Screens

The map is the costly part: an orientation each where the pilot must tell them apart, the menu, the map on an
approach. Planned by the session.

From the package site, which staged the map with the airports and VORs on and with its menu open: both work with the
generator as it is. At 60 NM the labels of the airports and VORs overlap over western Washington, so a screen of the map
needs a range or a place with fewer of them. A description of a map screen is in `git show 0178d83:kln89/screens/hello/nav-4/screen.ts`.
