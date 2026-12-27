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
