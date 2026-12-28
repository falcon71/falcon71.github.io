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

## Notes from nav-pages

Paths are below `vendor/kln89/kln89/src/` (2026-12-28).

- The NAV chapter links `/kln89/operation/dme-arcs/#nav-4-on-an-arc` (planned): NAV 4 shows `ARC` and the present radial from the VOR of the arc at the lower right, in leg mode, while the active waypoint is the end of the arc, the one after
  it, or the DME arc waypoint within 30 NM of the arc (`data/ArcRadial.ts`); not while the scanning window shows. The bottom field of its status column is then the desired track, and stays so afterwards (`controls/Nav4Row3Field.tsx`).
- With the DME arc waypoint in the scanning window, <kbd>CLR</kbd> asks `MOVE?` above 30 kt; at 30 kt or less the unit answers `No Intcpt`. Only an arc that begins an approach or a STAR asks it (klncore `data/flightplan/ArcEntryMove.ts`,
  `SidStar.ts` `movable`). Both rules are a pin difference, issue 603: the KLN 90B's pin lacks them, so the paragraph gets the mark. The NAV chapter links `#moving-the-dme-arc-waypoint` and says neither. NAV 2 has no reference VOR of the arc.
- Staging, which worked: the VOR-B approach of KELN via ICEBE, from 20 NM on the radial 300 of ELN at 120 kt, FPL 0 KSEA KELN, range 20. APT 8 of KELN: CRSR, outer knob 3, ENT, outer knob 1, ENT, ENT; then FPL 0 and NAV 4
  (`nav4Range: 20` in the storage; the screens `pages/nav/nav-4-*` show the form). `MOVE?`: pull the inner knob, CLR.

## Notes from flight-plans

Paths are below `vendor/kln89/kln89/src/` unless they name klncore (2026-12-28).

- **Links into the SID and STAR page:** Flight plans and the FPL chapter link `#changing-a-procedure` and `#deleting-a-procedure`; into DME arcs `#the-dme-arc-waypoint` and `#moving-the-dme-arc-waypoint`.
- The header in FPL 0 is the name and `-SID` or `-STAR` (`BANGR9-SID`). With the cursor on it, it reads `CHANGE SID?` or `CHANGE STAR?`; CLR changes that to `DELETE SID?` and back; ENT on `DELETE SID?` deletes at
  once, ENT on `CHANGE SID?` opens APT 7. On this unit the prompt of an approach reads `APPR` (`controls/FlightplanList.tsx:982-1043`, `pages/FplPage.tsx:466-471`).
- The inner knob on a header inserts an en route waypoint in front of the procedure; on a SID or STAR row it inserts a waypoint of that procedure, which counts toward the 35 only (`FlightplanList.tsx:791-810`).
- `Used as:` is also asked for a waypoint entered inside a SID or a STAR; `1 En Route?` leaves it a waypoint of the procedure (`legFor`). The KLN 90B does not ask there. No evidence for a bug in either unit; Flight plans
  leaves the case out.
- **A DME arc in FPL 0:** its first and last waypoint have a blank in place of the period (pin difference, issue 603; the FPL chapter leaves it to DME arcs). Both refuse with `Invald` / `Del`, and nothing goes in front of the
  last one (`Invald` / `Add`); the movable start asks `MOVE?`, or answers `No` / `Intcpt` at 30 kt or less or without a track (`FlightplanList.tsx:401-404,1048-1063`, klncore `data/flightplan/FlightplanEdit.ts:62-81`).
- Deleting the last waypoint of a procedure takes the header with it (`FlightplanList.tsx:946-960`).
- `flightPlan` screens to start from: `screens/shared/flight-plans.ts`, `screens/pages/fpl/states.ts`; `pages/fpl/fpl-0-procedures` shows a loaded SID and STAR.
