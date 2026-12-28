# Package nearest-direct-to (6)

**Note from the package site:** the status column names the pages of the nearest special use airspaces, flight service stations and
Center frequencies SUA 1, SUA 2, FSS 1 and CTR, and the Direct To page DIR. No page link reaches them; settle how
their sections on Nearest are headed, so that other pages can link them by anchor.

Nearest; Direct-to. Needs waypoint-pages. Writers: Sonnet. Reviewer: Opus. `kln90b/docs/plan/nearest-direct-to.md`
says how the KLN 90B's pages are built; Direct-to there is the example of a task page.

## Nearest (`operation/nearest`)

Made from `kln90b/src/content/docs/operation/nearest.mdx` and the sections of `pages/oth.mdx` on the flight service
stations and the Center frequencies. Same function, reached another way.

- The unit has a button for it, and a menu (`vendor/kln89/kln89/src/pages/NearestMenuPage.tsx`); the KLN 90B page's way through
  the scan and its shortcut over the message page are to be checked, not assumed.
- More kinds of lists (`vendor/kln89/kln89/src/data/navdata/NearestLists.ts`, `vendor/kln89/klncore/src/data/navdata/NearestList.ts`); the
  criteria for airports are a SET page.
- **New:** the nearest special use airspaces with their pages (`NearestSuaPage.tsx`,
  `vendor/kln89/kln89/src/data/navdata/NearestSuaList.ts`), and the choices for flight service and Center (`NearestFssPage.tsx`,
  `NearestCtrPage.tsx`). They are pages of no type; this page shows and explains them.

## Direct-to (`operation/direct-to`)

Made from `kln90b/src/content/docs/operation/direct-to.mdx`. Same logic (`vendor/kln89/klncore/src/services/ModeController.ts`,
`vendor/kln89/kln89/src/data/PilotDirectTo.ts`, `vendor/kln89/kln89/src/pages/DirectToPage.tsx`). To check statement by statement: where the
page appears, the order of the sources of the default waypoint, canceling, recentering, the direct-to in OBS mode.
**New:** the page that asks which use of a waypoint is meant when an approach uses it more than once
(`ApproachWaypointUsePage.tsx`); Non-precision approaches links here.

## Notes from controls

Paths are below `vendor/kln89/kln89/src/`; found by the research of the package controls (2026-12-27).

- The default of the Direct To page: CLR blanks it, a second CLR closes the page (`pages/DirectToPage.tsx:85-107`). After CRSR on that page the identifier is blank and stays so (`:370-377`). The page shows `DIR` only with its cursor off.
- In OBS mode the Direct To button on the page changes the title between `DIRECT TO:` and `ACTIVATE:` (`:108-117,351-359`).
- The menu of NRST: its cursor cannot be turned off, and the knobs never close it; NRST or CLR does. On SUA, FSS and CTR a step of the outer knob returns to the page from before NRST without turning the page type (`pages/NearestResultPage.tsx:83-91`); NRST returns to the menu.
- Halfway between KPDX and KSEA `FSS?` gives `No` / `Nrst` with the extract; a screen of FSS needs another position.

## Notes from waypoints

Paths are below `vendor/kln89/kln89/src/`; found by the research and the review of the package waypoints (2026-12-28).

- All five waypoint types have a nearest list, intersections and user waypoints included, in front of the first entry of the complete list; that of the user waypoints reaches 200 NM (`data/navdata/NearestLists.ts`). In it one click of the scan is one rank. The nearest VOR list takes VOR, VOR/DME and VORTAC only, while the complete list also holds DME-only stations (`klncore/src/data/navdata/NearestList.ts`).
- The Direct To button takes the waypoint a page shows (a waypoint page, an ACT page, the cursor row of FPL 0, the scan of NAV 4) as the default waypoint, else the active waypoint; ENT on the default flies at once without an approval (`pages/DirectToPage.tsx:140-165`). Waypoints and the database links `#the-default-waypoint` for it. Pressed on a page shown for approval, the button offers the active waypoint or a blank field, not the waypoint shown.
- CLR on the approval, on the Duplicate Waypoint page or on the choices to create a waypoint returns to the Direct To page with a blank field.
- An unknown identifier brings up the creation of a user waypoint in place of the page (User waypoints, `#creating-a-waypoint-from-the-direct-to-page-or-a-flight-plan`).
