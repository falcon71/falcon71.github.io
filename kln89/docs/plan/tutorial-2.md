# Package tutorial-2 (18)

Tutorial flight 2. Needs tutorial-1. Researcher, writer and reviewer: Opus. `kln90b/docs/plan/tutorial-2.md` and
`kln90b/docs/plan/tutorial-2-approach.md` say how the KLN 90B's page is built, and the style guide's section 17
holds in full, with what the maintainer found when flying the route.

## Tutorial flight 2 (`getting-started/tutorial-2`)

Made from `kln90b/src/content/docs/getting-started/tutorial-2.mdx`. The route and its lessons carry over: the
flight plan entered by hand, the departure along a radial in OBS mode, the airway waypoint by waypoint, the arrival
and the approach with their transitions and the duplicates to delete, VNAV for the descent, the visual approach for
a unit that is not approved for approaches.

- To check before anything is written: that the route fits the unit's flight plan with its procedures, and that the
  unit offers the same procedures and transitions (`vendor/kln89/klncore/src/data/navdata/SidStar.ts`).
- VNAV is set up differently (package vnav-alerts), so that part of the en route phase is written anew.
- The steps that change the course mode use the unit's button; the KLN 90B page's rule about the external switch
  does not apply.
- What the tutorial watches on the map changes with the map page of the unit.
- The maintainer flies the tutorial in the simulator before it is published.

## Likely split

From the top of descent, as the KLN 90B's package was split.

## Notes from flight-plans

Paths are below `vendor/kln89/kln89/src/` unless they name klncore (2026-12-28).

- On FPL 0 with waypoints the cursor comes on at the title of the column, not on a waypoint; the outer knob then goes to the second row clockwise and to the first counterclockwise.
- On the waypoint page shown for approval only CLR goes back to the FPL page; CRSR and the outer knob drop the entry and leave it.

## Notes from approaches

- On NAV 1 the scale line replaces the D-bar, so a step on the final approach watches the ACTV annunciator, not `CDI Scale:`. After `CHANGE APPR?` APT 8 opens with the cursor already on the loaded approach (2026-12-28).

## Notes from vnav-alerts

2026-12-29.

- VNAV is set up on ALT 2 (press ALT twice): the groundspeed before the cursor reaches the vertical speed, because VNAV starts as it arrives. The unit keeps the groundspeed of the last flight.
- The vertical speed cannot be set while the path needs less than 50 fpm, so the descent is set up not too early (VNAV, `#the-vertical-speed-stays-at-0000`; kln90b#678).
- The countdown shows on ALT 2 and in the last line of NAV 1 (`Vnv`, chosen with CLR); the pilot watches it there and does not rely on `Vnv Alert`.
