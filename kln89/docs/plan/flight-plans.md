# Package flight-plans (9)

Flight plans; the FPL chapter. Needs nav-pages. Researcher and writers: Sonnet. Reviewer: Opus.
`kln90b/docs/plan/flight-plans.md` and `kln90b/docs/plan/flight-plan-pages.md` say how the KLN 90B's pages are
built.

## Flight plans (`operation/flight-plans`)

Made from `kln90b/src/content/docs/operation/flight-plans.mdx`. Same logic (`vendor/kln89/klncore/src/data/flightplan/`,
`vendor/kln89/kln89/src/data/flightplan/`, `vendor/kln89/kln89/src/settings/KLN89BUserFlightplans.ts`). To check statement by statement: the
sizes of a flight plan and of FPL 0 with procedures, the questions of the top line and their wording, deleting a
flight plan, the make-room question, the waypoint type identification page (`vendor/kln89/kln89/src/pages/WaypointTypePage.tsx`,
`FplMakeRoomPage.tsx`). The route from the EFB and FPL 0 sent to it are the core's (`vendor/kln89/klncore/src/services/`). The
KLN 90B page's sections on reference waypoints and center waypoints go.

## FPL chapter (`pages/fpl`)

Made from `kln90b/src/content/docs/pages/fpl.mdx` and, for the figures beside the waypoints, `pages/dt.mdx`. One
list in the page area (`vendor/kln89/kln89/src/pages/FplPage.tsx`, `vendor/kln89/kln89/src/controls/FlightplanList.tsx`, `FlightplanRow.tsx`,
`FlightplanView.ts`). **The figures beside the waypoints** are a column of the page whose content the pilot changes
(`vendor/kln89/kln89/src/data/flightplan/FplColumn.ts`): the sections of the KLN 90B's D/T chapter on distance, times and desired
track and on dashes come here, each checked anew; the time zone links the SET chapter (planned). The active leg symbol, the procedure headers
and the row states keep their sections and anchors.

## Likely split

The FPL chapter as a package of its own.
