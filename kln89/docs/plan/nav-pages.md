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

## Notes from controls

Paths are below `vendor/kln89/kln89/src/`; found by the research of the package controls (2026-12-27).

- NAV 4 shows no page identification, no `*CRSR*` and no `*KYBD*`: the bottom line of its status column is a field that CLR steps through groundspeed, ETE, cross-track error and desired track (`controls/Nav4Row3Field.tsx:51-78`). It has no annunciator bar. While its cursor is on, `Menu?` shows on the map.
- CLR closes the menu of the map and also toggles the declutter (`pages/Nav4Page.tsx:344-365`). The layer of the special use airspaces is off after every power-on (`VolatileMemory.ts:86-91`).
- The scan of NAV 4: pulling the knob turns the cursor off and shows a field at the lower right with the active waypoint; each step shows the next waypoint of FPL 0; the Direct To button takes it (`pages/Nav4Page.tsx:138-158,288-318`). A screen of it stages.
- The knobs pass over NAV 4 while it is set to track up and there is no track (`PageTreeController.ts:43-62`, `Nav4Page.tsx:169-176`); with NAV 4 as the last NAV page the outer knob passes over the whole NAV type. Newer commits of the branch change this (kln90b issue 626: NAV 4 is always selectable, its map is empty without a direction); check the pin before writing about it.
- `pages/nav/home-nav-1`, `pages/nav/nav-1-fly-left` and `pages/nav/nav-2` have their fields and explanations since the package controls.

## Notes from waypoints

Paths are below `vendor/kln89/kln89/src/`; found by the research and the review of the package waypoints (2026-12-28).

- NAV 2: ENT with the cursor off and a position opens the page `Save WPT at`; the task is User waypoints, `/kln89/operation/user-waypoints/#saving-the-present-position`. The NAV 2 section says it in one sentence with the link. Its screens are `waypoint/save-position` and `waypoint/save-position-overwrite`.
- `Ref` of NAV 2 takes any waypoint, with the approval; an unknown identifier opens the creation of a user waypoint, and the cursor stays on `Ref` after the approval.

## Notes from nearest-direct-to

Paths are below `vendor/kln89/kln89/src/` (2026-12-28).

- NAV 4 draws the outlines of the five nearest special use airspaces, the ones of SUA 1 (`data/navdata/NearestSuaList.ts`), and only the airports that meet the nearest airport criteria
  (`controls/map/Nav4Map.tsx:281,416-427`). Nearest explains both.
- NAV 2 takes the nearest VOR, VOR/DME or VORTAC of every class, terminal ones included, unlike the KLN 90B's, which looks for low and high altitude VORs (`data/navdata/NearestVor.ts:5-13,41-47`).
- With the inner knob pulled out, the waypoint of the scanning window is the default waypoint of the Direct To page (Direct-to, `#the-default-waypoint`). Once the missed approach point is passed, NAV 4 with the knob pushed in
  still offers that point, kln90b#653 (`pages/Nav4Page.tsx:321-328`); Direct-to describes it with the comment.

## Notes from navigation

Paths are below `vendor/kln89/kln89/src/` unless they name klncore (2026-12-28).

- Modes of operation links `/kln89/pages/nav/#nav-1-in-obs-mode` and `#nav-1-without-an-active-waypoint`: the chapter creates both.
- NAV 1: the second line steps with CLR through the D-bar, `Fly` and `CDI Scale:`, keeps the choice when the page is left, and shows the D-bar again after a power-on (`data/VolatileMemory.ts:134-139,221`); with the
  cursor off CLR does nothing there (`pages/Nav1Page.tsx:171-173`). The CDI scale factor as a task is Modes of operation, `#the-cdi-scale-factor`. `Fly` has two decimals below 10 and one below 100 (`:46-60`).
- OBS mode: the place of `DTK` is blank on NAV 1; the bottom field of NAV 4 skips the desired track, and that choice is lost when NAV 4 is shown in OBS mode (`controls/Nav4Row3Field.tsx:132-139`). NAV 4 draws the course
  line from edge to edge without the legs of the plan (`controls/map/Nav4Map.tsx:391-413`) and shows no waypoint alert on the map.
- The explanations of the fields `tk` and `brg` give the variation of the active waypoint in OBS mode without the exceptions: an approach (the variation at its airport) and a user-defined variation (Modes of operation,
  `#magnetic-variation`). Decide with the chapter whether the explanations need them.
