# Package tutorial-1 (17)

Tutorial flight 1. Needs every package before it. Researcher, writer and reviewer: Opus.
`kln90b/docs/plan/tutorial-1.md` says how the KLN 90B's page is built, and the style guide's section 17 holds in
full.

## Tutorial flight 1 (`getting-started/tutorial-1`)

Made from `kln90b/src/content/docs/getting-started/tutorial-1.mdx`. The route, the lesson (basic operation and
direct-to, no flight plan), the phases, the charts to look up and the altitudes carry over
(house rules, section 6: the route is the KLN 90B's). Every step and every screen is the KLN 89's: another
power-on sequence, other controls, other pages for the same information.

- Each phase of the KLN 90B page is kept; each step is rewritten for the unit and tried on the generator.
- Where the KLN 90B page teaches a page that uses the whole screen, the tutorial teaches the map page instead.
- The requirement on the aircraft and the note on which navigation data the flight was checked with are checked
  anew.
- The maintainer flies the tutorial in the simulator before it is published.

## Notes from power-on

- On the first flight with the unit in an aircraft the search for satellites takes about 25 minutes, because the acquisition setting is `Real` by
  default and the unit has no almanac data; no entry on the Initialization page shortens it. The page tells the pilot to set `Fast` on SET 12 before
  anything else needs a position, unless the pin has the fix of
  kln90b#640, which makes `Fast` the default (package power-on, 2026-12-27).

## Notes from approaches

- RNAV 17 and RNAV 35 at KTIW via CARRO and RNAV 34 at KFHR via ISLND start at the fix that is also their holding point. With such an approach in FPL 0 a typed direct-to to CARRO or ISLND flies to the holding point (Direct-to, "`Used as`"). Use the
  cursor on FPL 0 where a step flies there (2026-12-28).
