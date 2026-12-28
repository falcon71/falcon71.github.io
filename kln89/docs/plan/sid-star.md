# Package sid-star (10)

SID and STAR procedures; DME arcs. Needs flight-plans. Researcher, writers and reviewer: Opus.
`kln90b/docs/plan/sid-star.md` says how the KLN 90B's pages are built. Kept at the KLN 90B's size.

| Page | Made from | What to check in the code |
| --- | --- | --- |
| SID and STAR procedures (`operation/departures-arrivals`) | `operation/departures-arrivals.mdx` | Same logic (`vendor/kln89/klncore/src/data/navdata/SidStar.ts`). The steps of the selection and their questions (`vendor/kln89/kln89/src/pages/Apt7Page.tsx`, `SidStarSteps.tsx`, `SidStarQuestions.tsx`); where a procedure goes in FPL 0 and what the load deletes and tells (`vendor/kln89/kln89/src/data/ProcedureLoad.ts`); the headers and their questions; editing a procedure's waypoints. The two rules of procedure selection are stated plainly (style guide, section 17). The procedures do not depend on an approval for approaches: check (`vendor/kln89/kln89/src/pages/PageTrees.ts`) |
| DME arcs (`operation/dme-arcs`) | `operation/dme-arcs.mdx` | Same logic (`vendor/kln89/klncore/src/data/flightplan/ArcData.ts`, `ArcEntryMove.ts`); what the pages show of an arc (`vendor/kln89/kln89/src/data/ArcRadial.ts`, `vendor/kln89/kln89/src/pages/Nav4Page.tsx`, `vendor/kln89/kln89/src/controls/FlightplanList.tsx`). The drawings of the KLN 90B page are copied |

## The sections, settled after the research (2026-12-28)

One session, two writers in parallel, one per page. Headings and anchors are the KLN 90B's; a heading that quotes the screen quotes the KLN 89's.

### SID and STAR procedures (`operation/departures-arrivals`, `sidebar.order` 8)

All sections of the KLN 90B page stay, in its order. What changes:

1. "Loading a SID", "Loading a STAR": the steps of this unit (screen `pages/apt/…` of the APT chapter, exists); a STAR while FPL 0 holds an approach to its airport.
2. "A transition must be selected" (screen `sid-star/duplicates`, one screen with the cursor scrolled so that both copies are in view), with a new section
   `` ### `XXXXX Deleted` `` before the Redundant one: the unit deletes the one copy right in front of the procedure itself (screen `sid-star/waypoint-deleted`), and
   `` ### `Redundant WPTs In FPL` `` (`#redundant-wpts-in-fpl`; screen `sid-star/redundant-wpts`).
3. "The procedure in FPL 0": screen `pages/fpl/fpl-0-procedures` (exists); `sid-star/star-header`.
4. "The question to make room for a procedure" (screen `sid-star/make-room`): one question with the total; `Fpl Is` `Full` in one sentence.
5. "Changing a procedure" (screens `sid-star/change-sid`, `change-sid-apt-7`), "Deleting a procedure" (`sid-star/delete-sid`).
6. "Editing the waypoints of a procedure": the two waypoints of a DME arc in one sentence and the link.
7. "Flying a SID or a STAR" with `` ### `If Required Select OBS` `` (`#if-required-select-obs`; screen `sid-star/select-obs`, `Adj Nav Crs to` answered before).

Left out: the direct-to that moves to the procedure's copy of its waypoint (Direct-to owns direct-tos; both units do it); that the message comes again on the return to leg mode.

### DME arcs (`operation/dme-arcs`, `sidebar.order` 8.5)

The DME arc waypoint is, on this page, the waypoint of FPL 0 where the unit starts the arc. It is the fix at the beginning of the arc, or the point the unit computes. The
example is the VOR/DME 27 approach of Yakima via WIKIK; GROMO4 stays as the example of a SID's arc, whose fix stays.

1. "Arcs in a procedure" (screen `dme-arcs/fpl-0-arc`: GROMO4 with its blanks), with a new section `### Arcs of more than 180°` (drawing `DmeArcLong`).
2. "The DME arc waypoint" (drawing `DmeArcEntry`, its right half with ARCBG kept; screens `dme-arcs/vor-27-waypoints` for the last step on APT 8, `dme-arcs/act-arc-waypoint`), Good to know box,
   what the two waypoints of an arc refuse, `### The name of a DME arc waypoint`.
3. "Moving the DME arc waypoint" (drawing `DmeArcMove` from ARCBG; screens `dme-arcs/nav-4-move`, `fpl-0-moved`), with `` ### `MOVE?` in FPL 0 `` (`#move-in-fpl-0`; screen
   `dme-arcs/fpl-0-move-approach`) and `` ### `No` `Intcpt` `` (`#no-intcpt`; screen `dme-arcs/no-intcpt`).
4. "Flying the arc" (Availability box) with "Distance, time and bearing on the arc" (`dme-arcs/nav-1-arc`), "NAV 4 on an arc" (`dme-arcs/nav-4-arc`), "Leaving the arc". The turns onto and off the arc in two or three
   sentences: what the pilot sees, no geometry.
5. "An arc in OBS mode" (`dme-arcs/nav-4-obs`).

No counterpart: `gromo4-waypoints` (the list shows only that GROMO stays), `nav-2-arc`, `nav-2-arc-ahead`. The FAA extract has no STAR with an arc; what holds for STARs rests on the code.

### Pin differences, with their marks

| Paragraph of DME arcs | Mark |
| --- | --- |
| The fix at the beginning of the arc stays; the computed point only for an arc that begins an approach or a STAR; the 30 kt; which arcs `MOVE?` moves; neither end is deleted | `issue 603` |
| The turns onto and off the arc and the desired track during them | `issue 605` |
| An arc with more than 180° ahead is left | `issue 590` |

Unit differences: the letter `T`, `ARC` on NAV 4 and its 30 NM, NAV 2 without a reference VOR, all texts, `No` `Intcpt` on the map page as well.

## Changes to earlier pages

- `pages/nav.mdx`, "Decluttering"/the scanning window: `MOVE?` appears only for the start of an arc that begins an approach or a STAR; one clause.
- `operation/flight-plans.mdx`, "Procedures in the flight plan": a single waypoint of a SID or a STAR can be deleted, except the two of a DME arc; one clause and the link.
- `pages/fpl.mdx`, "Procedure headers": the two waypoints of an arc have a blank in place of the period; <kbd>CLR</kbd> on the start of an approach's first arc asks `MOVE?`; one sentence and the link.

## As written (2026-12-28)

Approved by the maintainer on 2026-12-28. Both pages were reviewed in two rounds. Sections, anchors and screens are the ones planned above, except:

- `sid-star/duplicates` shows BANGR9 with the transition ARRIE in a route over `ARRIE`: the page has four rows, and no window of them holds both copies of a waypoint of CHINS5.
- The case of an approach in FPL 0 without its airport stands in "Where the procedure goes in FPL 0".
- The approach example of DME arcs flies KDLS to KYKM, so that the unit computes `D187M`; the three NAV 4 screens are in actual track up, where the arc is in view.
- "Arcs of more than 180°" is explained by the drawing `DmeArcLong` with invented names; the example of WENAS7 needed a chart to picture it (maintainer, 2026-12-28; style guide, section 16).
- Sequencing ("Where turn anticipation begins") and Modes of operation ("The course messages") got one clause each on the arc, besides the pages listed above.

**Changes for both, made in the KLN 90B manual:** SID and STAR procedures: a STAR splits the leg to the airport, and its first leg then usually becomes active; the approach as the row
after a STAR. DME arcs: the course message at the turns onto and off the arc where the unit neither reads nor turns the indicator; no guidance on an arc with more than 180° ahead
(comment kln90b#590, kln90b#591; the reviewer flew WENAS7 via SUNED on that pin).

**Checked in the code and its tests only:** a STAR that begins with an arc, and an arc whose fix lies off it (the FAA extract has neither).

**Left out:** `Fpl Is` `Full` when the active waypoint is the copy that the load would delete by itself; a long arc dropped after a sharp turn with turn anticipation off.

**Filed:** kln90b#666 (the computed DME arc waypoint is not computed again at the load; comment in DME arcs of both manuals).

**Open issues whose fix changes the screens:** kln90b#655 (`sid-star/change-sid`, `delete-sid`, `star-header`, `dme-arcs/fpl-0-arc`).
