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

### Sections (`sidebar.order` 7)

Headings and anchors are the KLN 90B's where the section is the same. "The NAV pages on both sides", Super NAV 1, NAV 3's tracks and
safe altitudes, the runway diagrams, the plus of a waypoint page and heading "Super NAV 5" have no counterpart.

1. Summary; title `NAV pages`.
2. `## NAV 1: the navigation situation` (screen `pages/nav/home-nav-1`), with
   - `### The lines that CLR changes` (new; screens `pages/nav/nav-1-fly-left` and `pages/nav/nav-1-radial`): what the second and the last line offer, that the choice stays until the next power-on;
     `CDI Scale:` links Modes of operation, `Vnv` links VNAV.
   - `### NAV 1 after a direct-to` (screen `direct-to/nav-1`), `### NAV 1 in OBS mode` (screen `navigation/obs`), `### NAV 1 without an active waypoint` (`pages/nav/nav-1-no-wpt`),
     `### NAV 1 without a position` (`pages/nav/nav-1-no-gps`), `### NAV 1 in the approach modes` (text only).
3. `## NAV 2: the present position` (screens `pages/nav/nav-2`, `pages/nav/nav-2-lat-lon`), with `### Another reference waypoint` (new; a procedure and screen `pages/nav/nav-2-reference`). Saving the position is one
   sentence and the link. The screen without a position: `pages/nav/nav-2-no-gps`.
4. `## NAV 3: flight times` (screens `pages/nav/nav-3`, `pages/nav/nav-3-before-takeoff`), from D/T 4, with `### The flight timer`, from `operation/trip-planning`, which is owned here. The time zone links `/kln89/pages/set/#the-time-zone` (planned).
5. `## NAV 4: the map` (screen `pages/nav/nav-4`), with
   - `### What NAV 4 draws` (screens `pages/nav/nav-4-approach`, `pages/nav/nav-4-obs`); a DME arc is one sentence and the link `/kln89/operation/dme-arcs/#nav-4-on-an-arc` (planned; the KLN 90B's `#nav-2-and-super-nav-5-on-an-arc`).
   - `### The status column of NAV 4` (from "The left side of Super NAV 5"; screen `pages/nav/nav-4-bottom-field`).
   - `### The range scale and AUTO` (screen `pages/nav/nav-4-cursor`).
   - `### The pop-up menu` (screen `pages/nav/nav-4-menu`).
   - `### The map orientation` (screen `pages/nav/nav-4-tk-up`; the Availability box for heading up).
   - `### The map is blank in actual track up` (the Good to know box; screen `pages/nav/nav-4-tk-up-stopped`): here the knobs also pass over NAV 4 (kln90b#626, fixed after the pin).
   - `### The SUA, VOR and APT selections` (screens `pages/nav/nav-4-layers`, `pages/nav/nav-4-sua`).
   - `### Decluttering` (screen `pages/nav/nav-4-declutter`, the counterpart of `nav-4-layers`).
   - `### The scanning window` (from "The window"; screen `pages/nav/nav-4-window`).
6. `## Where the NAV pages are used`.

**The depth.** Left out: the hysteresis of `AUTO` and the numbers of its box, the ranges in kilometers, the order in which labels give way, what the first knob step does when it leaves `AUTO`, the search intervals.

## Screens

The ids are above. The map on a DME arc (`ARC` and the radial, `MOVE?`) is staged by the package sid-star.

## As written (2026-12-28)

Reviewed in two rounds. Sections, anchors and screens are the ones planned above. The sections on NAV 1, NAV 2 and the map compare well with their sources; "The lines that CLR changes", "Another reference waypoint" and "The status column of NAV 4" are
largely new, and NAV 3 comes from D/T 4 and Trip planning.

- **kln90b#626** (closed, fixed after the pin in e5f4c6cc): the comment stands on "The map is blank in actual track up", on the paragraph of the map orientation (desired track up without an active waypoint) and in Controls and display,
  "Selecting a page". With the next pin the knobs stop at NAV 4 at all times, so the Good to know box, the paragraph after it and that sentence change.
- **`AUTO` and a waypoint beside or behind the aircraft:** outside north up the unit's range scale can leave the active waypoint off the map (`data/Nav4Geometry.ts`, one box for every orientation). The page says so in one sentence, with the comment
  kln90b#662 (open, one issue for both units; the KLN 90B page has the comment too).
- **`MOVE?` in the scanning window** is the KLN 90B's sentence and the link. Which arcs ask it and above what speed belongs to DME arcs (`sid-star.md`).
- **Changes for both, made in the KLN 90B manual:** a waypoint behind you can lie off the map with `AUTO` (staged there); the power-on resets `FLT` (dt-4). Its paragraph on desired track up got the comment kln90b#627.
- **Earlier KLN 89 pages corrected:** Controls and display (the knobs and NAV 4), Power-on ("SUA selection").
- **Left as they are:** the explanations of `tk` and `brg` in OBS mode; `dtk` beside them links Magnetic variation, which has the exceptions.
- **Not staged:** heading up (it looks like actual track up), NAV 1 after the loss of integrity on an approach, the arc on the map (package sid-star).
