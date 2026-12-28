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

## Notes from controls

Paths are below `vendor/kln89/kln89/src/`; found by the research of the package controls (2026-12-27).

- The cursor of FPL 0 with waypoints starts on the column label (`>Dis`); clockwise follows line 2, counterclockwise line 1. An empty flight plan starts on its blank line. A numbered flight plan with waypoints starts on `Use?`, then `Use? Inverted?` (`pages/FplPage.tsx:301-361,477,518`).
- While an entry is open the lines after it show `----` (`controls/FlightplanList.tsx:585-588`). CLR on the entry removes the new line (`:1029`).
- While a line asks `Del KOLM  ?`, a step of the inner knob withdraws the question and at once opens an entry in front of the waypoint. Approach waypoints and fixes of a DME arc refuse with `Invald` / `Del`, and an entry in front of an approach waypoint with `Invald` / `Add`.
- `Delete FPL?` (CLR with the cursor off) moves the list down; CLR, any knob step and CRSR withdraw it, and the knob does nothing else (`FplPage.tsx:77-89,403-421`).

## Notes from waypoints

Paths are below `vendor/kln89/kln89/src/`; found by the research and the review of the package waypoints (2026-12-28).

- An identifier no waypoint has brings up the creation of a user waypoint; the new waypoint shows for approval and is then inserted. CLR on the approval drops the row and keeps the waypoint in the user database. After an insertion the cursor is on the next row (`controls/FlightplanList.tsx`).
- A route from the EFB: the unit makes a waypoint for each latitude and longitude fix and each point-bearing-distance leg, with the first four characters of the name of the fix and a letter where that is taken; a fix without a free letter or without room is left out (`klncore/src/services/EfbRouteResolver.ts`, `klncore/src/data/navdata/UniqueIdentGenerator.ts`), with `USR DB` / `Full`. They are not on OTH 4, count toward the 500, are deleted at the power-off and power-on unless used, and are never saved for a later flight, so a saved plan then loses them (`WPT xxxxx Deleted`). User waypoints says all of that but the names.
- User waypoints links `#loading-a-route-from-the-efb` and `#adding-a-waypoint`.

## Notes from navigation

Paths are below `vendor/kln89/kln89/src/` unless they name klncore (2026-12-28).

- The active leg symbol of FPL 0 is two signs in one column, one before the waypoint the leg starts at and one before the active waypoint; after a direct-to and in OBS mode only the arrow; none without a position
  (`controls/FlightplanList.tsx:684-701`). During the waypoint alert only the arrow flashes, never the leg symbol (`:596`): kln90b#658, open; the chapter describes the pin and carries the comment.
- The column of FPL 0 set to `Dtk` reads `OBS` in OBS mode (`data/flightplan/FplColumn.ts:20-60`); after a power-on the column is `Dis`.
- Changing from OBS to leg mode turns the cursor of the FPL pages off from any line (`pages/FplPage.tsx:427-431`).
- In leg mode every edit of FPL 0 and `Use?` make the closest leg active; in OBS mode the active waypoint and the course stay. Adding the waypoint of a direct-to to FPL 0 links the direct-to with it (klncore
  `data/navdata/ActiveWaypoint.ts:558-659`).
- The waypoint type identification page (the official term here too) is titled `Used as:` after the identifier, with `1 En Route?` and `2 SID/STAR?` (`pages/WaypointTypePage.tsx`).
- Anchors linked here: `#flying-the-active-flight-plan`, `#the-waypoint-type-identification-page`; in the FPL chapter `#the-active-leg-symbol`, `#fpl-0-during-a-direct-to-and-in-obs-mode`.
