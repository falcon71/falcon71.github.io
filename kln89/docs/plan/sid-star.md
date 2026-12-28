# Package sid-star (10)

SID and STAR procedures; DME arcs. Needs flight-plans. Researcher, writers and reviewer: Opus.
`kln90b/docs/plan/sid-star.md` says how the KLN 90B's pages are built. Kept at the KLN 90B's size.

| Page | Made from | What to check in the code |
| --- | --- | --- |
| SID and STAR procedures (`operation/departures-arrivals`) | `operation/departures-arrivals.mdx` | Same logic (`vendor/kln89/klncore/src/data/navdata/SidStar.ts`). The steps of the selection and their questions (`vendor/kln89/kln89/src/pages/Apt7Page.tsx`, `SidStarSteps.tsx`, `SidStarQuestions.tsx`); where a procedure goes in FPL 0 and what the load deletes and tells (`vendor/kln89/kln89/src/data/ProcedureLoad.ts`); the headers and their questions; editing a procedure's waypoints. The two rules of procedure selection are stated plainly (style guide, section 17). The procedures do not depend on an approval for approaches: check (`vendor/kln89/kln89/src/pages/PageTrees.ts`) |
| DME arcs (`operation/dme-arcs`) | `operation/dme-arcs.mdx` | Same logic (`vendor/kln89/klncore/src/data/flightplan/ArcData.ts`, `ArcEntryMove.ts`); what the pages show of an arc (`vendor/kln89/kln89/src/data/ArcRadial.ts`, `vendor/kln89/kln89/src/pages/Nav4Page.tsx`, `vendor/kln89/kln89/src/controls/FlightplanList.tsx`). The drawings of the KLN 90B page are copied |

## Pin differences to expect

The KLN 89's pin has several fixes of DME arcs that the KLN 90B's pin lacks. DME arcs is the page where the two
manuals will differ most for that reason; each such place gets its mark (house rules, section 3, "Two pins").

## Notes from waypoint-pages

Paths are below `vendor/kln89/kln89/src/`; found by the research and the review of the package waypoint-pages (2026-12-28).

- **Anchors the APT chapter links** (all the KLN 90B's): `#loading-a-sid`, `#loading-a-star`, `#a-transition-must-be-selected`, `#redundant-wpts-in-fpl` (the heading
  `Redundant WPTs In FPL` keeps it), `#where-the-procedure-goes-in-fpl-0`, `#what-the-unit-keeps-of-a-procedure`, `#which-procedures-the-unit-offers`, and `/kln89/operation/dme-arcs/#arcs-in-a-procedure`.
- Both questions can follow each other: `Replace Existing` / `SID`, then `Add SID  And` / `Airport to Fpl 0`. The airport is asked for whenever it must be added, also into an empty
  FPL 0 (`pages/SidStarQuestions.tsx:34-90`, `data/ProcedureLoad.ts:105-186`). The APT chapter has both screens.
- A STAR asks no airport question and adds no airport while FPL 0 holds an approach to its airport; it goes in front of that approach (`placeSidStar`). No odd case here, because an approach
  never adds its airport.
- A SID's airport goes in front of the SID, a STAR's to the end.
- The load deletes the en route waypoint right in front of the procedure when it equals the first waypoint, with the message `XXXXX Deleted` / `From FPL 0`. Other copies among the en route
  waypoints raise `Redundant WPTs In FPL` / `Edit Enroute WPTs` / `As Necessary` (`data/ProcedureLoad.ts:40-70`).
- A full FPL 0: `Delete n Wpts` (`Delete 1 Wpt`) / `to Make Room` / `in Flight Plan` / `CONTINUE?`; ENT deletes from the start of FPL 0 and loads; CLR or CRSR shows FPL 0 with nothing
  loaded; `Fpl Is` / `Full` when no room can be made (`pages/ProcedureMakeRoomPage.tsx`).
- With the cursor off during a selection, the next turn of a knob closes the step shown; the outer knob also moves the cursor of the step beneath (`pages/MainPage.tsx`, `popAndDispatch`). The APT chapter says it.

## Notes from navigation

Paths are below `vendor/kln89/kln89/src/` unless they name klncore (2026-12-28).

- Pin difference, issue 605: turns onto and off a DME arc are flown on a circle of their own, fixed by the arc (its offset is a fifth of the arc's length, at most 2 NM), whatever the groundspeed, as long as 25° of bank is
  enough; a faster aircraft gets the turn of straight legs (klncore `SequencingGeometry.ts:101-184`, `NavCalculator.ts:210-237,913-933`). During the turn onto the arc the desired track is the course of the arc where the turn ends.
  Sequencing does not mention it: DME arcs owns it, with the mark.
- OBS mode on an arc: the course line runs straight through the end of the arc. Modes of operation links `/kln89/operation/dme-arcs/#an-arc-in-obs-mode`.
- `If Required Select OBS`: Modes of operation links `/kln89/operation/departures-arrivals/#if-required-select-obs`; Sequencing links `#what-the-unit-keeps-of-a-procedure`.
