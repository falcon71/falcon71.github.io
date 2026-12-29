# Package receiver-oth (13)

GPS reception and RAIM; Inside the GPS simulation; the OTH chapter. Needs vnav-alerts. Researcher and writers:
Sonnet. Reviewer: Opus. `kln90b/docs/plan/sta.md` and `kln90b/docs/plan/fuel-air-data.md` say how the KLN 90B's
pages are built.

| Page | Made from | What to check in the code |
| --- | --- | --- |
| GPS reception and RAIM (`operation/gps-receiver`) | `operation/gps-receiver.mdx` | Same logic: the receiver is the core's (`vendor/kln89/klncore/src/gps/`). The page names and the texts of the states change; the pilot can take a satellite out of the solution (`vendor/kln89/kln89/src/pages/Oth2Page.tsx`): new. Fast acquisition is a setting of the unit's page of fictitious settings |
| Inside the GPS simulation (`operation/gps-simulation`) | `operation/gps-simulation.mdx` | The nearest to a plain copy in the manual: the model and every number of it are the core's. Its part on the failures goes, with the drawings of the failures; the other drawings are copied. Check that the unit feeds the model the same way (`vendor/kln89/kln89/src/KLN89BPlatform.ts`) |
| OTH chapter (`pages/oth`) | `pages/sta.mdx`; `pages/oth.mdx` | The receiver's pages and the software status (`Oth1Page.tsx` to `Oth3Page.tsx`, `Oth6Page.tsx`, `vendor/kln89/kln89/src/data/RaimIntervals.ts`) from the STA chapter; the list of user waypoints and of remarks (`Oth4Page.tsx`, `Oth5Page.tsx`) and the pages of the fuel computer and the air data computer (`FuelPages.tsx`, `AirdataPages.tsx`, `vendor/kln89/klncore/src/inputs/`) from the OTH chapter. Which pages a unit has, and their numbers, depend on the installation (`vendor/kln89/kln89/src/pages/PageTrees.ts`): the chapter's first section, as in the KLN 90B's. The KLN 90B's pages for flight service and Center are Nearest's |

The RAIM prediction shows its result in another form than the KLN 90B's page; its section is written anew.

## Likely split

The OTH chapter as a package of its own.

## Notes from power-on

Paths are below `vendor/kln89/`; found by the research and the review of the package power-on (2026-12-27).

- The acquisition setting is `GPS Acq:` with `Real` and `Fast` on SET 12, headed `SIM SETTINGS`; the default is `Fast` (`kln89/src/settings/KLN89BUserSettings.ts`). `Fast` sets the memory to the truth at every power-on, and at once when it is chosen while the unit has no position.
- A unit that has never navigated in the aircraft has no almanac data. Staged with `Real`: `INIT` on OTH 1 and the first position after about 25 minutes (the KLN 90B page says about 20), against 8 seconds with `Fast`; each position, date or time entered starts that search over (`klncore/src/gps/Gps.ts` reinitializeSearch, `GpsSearch.ts` begin). Only a pilot who chooses `Real` meets this case. Power-on and initialization no longer has a box on it.
- Staged: 10 to 25 seconds with current ephemeris data, 42 to 105 seconds without. `GpsSearch.ts` is the same at both pins.
- The unit has no message for a first position far from the stored one and none for a corrected clock (`kln89/src/KLN89BCore.ts:454-459`), so those sections of the KLN 90B page go.
- The states on OTH 1: `INIT`, `ACQ`, `TRAN`, `NAV`, `NAV A`, `NAV D`, `DEGRD`; `FAILR` never comes, because nothing fails (`kln89/src/pages/Oth1Page.tsx:13-22`).
- The satellites deselected on OTH 2 are back after every power-on (`klncore/src/gps/Gps.ts` powerChanged).
- OTH chapter: the Fuel on Board page of the power-on offers the amount the unit last had, `Full?` and `Ok?`, 0000 to 9999 in the installation's fuel unit (`kln89/src/pages/startup/FuelOnBoardPage.tsx`); a start with the engine running takes the fuel in the tanks instead. The amount is counted down only where the fuel management system sends the fuel used. OTH 7 takes the same entry; the page is explained on Power-on and initialization, which links the chapter.
- Power-on and initialization links the KLN 90B's anchors `#acquiring-satellites`, `#the-gps-states` and `#real-and-fast-acquisition`.

## Notes from waypoints

Paths are below `vendor/kln89/kln89/src/`; found by the research and the review of the package waypoints (2026-12-28).

- OTH 4 (`pages/Oth4Page.tsx`): the screens `pages/oth/oth-4-user-waypoints`, `oth-4-delete-question` and `oth-4-used-in-fpl` exist; deleting is User waypoints, `#deleting-a-user-waypoint`. The page has no type column and does not list the waypoints of a route from the EFB.
- OTH 5 lists the waypoints with remarks and marks a user waypoint with `U`.
- An unknown identifier in the destination field of OTH 3 shows `Invald` / `Ent` and closes the entry; Waypoints and the database says so.

## Notes from waypoint-pages

Paths are below `vendor/kln89/kln89/src/`; found by the research and the review of the package waypoint-pages (2026-12-28).

- OTH 5 lists the airports and the user waypoints with remarks, those with blanked lines too, and is the only place to delete them; the rules are the APT chapter's, `#apt-6-airport-remarks`.

## Notes from nav-pages

Paths are below `vendor/kln89/kln89/src/` (2026-12-28).

- The NAV chapter links `/kln89/operation/gps-receiver/#losing-the-position-in-flight` (planned). Without a position the map of NAV 4 is blank, the aircraft included, NAV 2 shows no nearby VOR and only dashes, and the flight timer of NAV 3 stops.

## Notes from approaches

Paths are below `vendor/kln89/` (2026-12-28).

- Anchors linked: `/kln89/operation/gps-receiver/` with `#raim`, `#predicting-raim`, `#messages-of-the-receiver`. The approach's own two messages and what RAIM decides in an approach are on Non-precision approaches, `#raim-in-an-approach`.
- OTH 3 predicts with the limit of approach active mode (`kln89/src/pages/Oth3Page.tsx`, near line 316). `State` on OTH 1 judges the satellite geometry by the limit of the mode: 2 NM en route, 1 NM armed, 0.3 NM active (`Oth1Page.tsx`,
  near line 104); it names no approach mode.
- The unit is built without receiver failures (`KLN89BCore.ts`, `NO_RECEIVER_FAILURES`), so RAIM never finds an error today; the clauses of the KLN 90B on a found error are left out.
- The page has the glossary entry `RAIM`.

## Notes from vnav-alerts

2026-12-29.

- VNAV, Airspace and altitude alerting and the ALT chapter link `/kln89/operation/gps-receiver/#the-altitude-input` and VNAV `#losing-the-position-in-flight` (both planned). The altitude input is the indicated altitude with the baro setting of ALT 1 applied (`vendor/kln89/klncore/src/gps/Gps.ts:1068`).
