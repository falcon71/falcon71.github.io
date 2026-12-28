# Package vnav-alerts (12)

VNAV; Airspace and altitude alerting; the ALT chapter. Needs approaches. Researcher and writers: Opus for VNAV,
Sonnet for the rest. Reviewer: Opus. `kln90b/docs/plan/vnav-alerts.md` says how the KLN 90B's pages are built. Kept
at the KLN 90B's size: VNAV is the unit's own.

| Page | Made from | What to check in the code |
| --- | --- | --- |
| VNAV (`operation/vnav`) | `operation/vnav.mdx` | Largely anew inside the KLN 90B page's sections: the unit has a class of its own (`vendor/kln89/kln89/src/data/Vnav.ts`, `VnavAlert.ts`), and the pilot defines the descent in another way than on the KLN 90B. The states, the countdown, the alert, which waypoint, what ends it: each from the code. The KLN 90B page's section on the angle and its drawing are reworked or go |
| Airspace and altitude alerting (`operation/alerts`) | `operation/alerts.mdx` | The airspace alert is the core's (`vendor/kln89/klncore/src/data/navdata/AirspaceAlert.ts`; texts in `vendor/kln89/kln89/src/data/navdata/AirspaceAlertTexts.ts`); altitude alerting too (`vendor/kln89/klncore/src/services/AltAlert.ts`), with its settings on one SET page. The KLN 90B page's section on the height above an airport goes. The baro setting keeps its section |
| ALT chapter (`pages/alt`) | the ALT page of `operation/alerts.mdx`; the safe altitudes and the altitude and VNAV fields of `pages/nav.mdx` | ALT 1 and ALT 2 (`vendor/kln89/kln89/src/pages/AltPage.tsx`, `vendor/kln89/kln89/src/data/AltitudeMinimums.ts`). The chapter says how the ALT button steps through the pages and back. Minimum safe altitudes are owned here, with the KLN 90B chapter's anchor `#minimum-safe-altitudes` |

## Pin differences to expect

The safe altitudes: the KLN 89's pin has another grid and another reach than the KLN 90B's pin.

## Notes from nearest-direct-to

Paths are below `vendor/kln89/kln89/src/` (2026-12-28).

- Which airspaces the airspace alert takes: Class B, Class C, TMA and CTA only with a ceiling of 19,500 ft or lower (`vendor/kln89/klncore/src/data/navdata/TerminalAirspace.ts:4-21`, `SuaRules.ts`). The KLN 90B's Airspace and altitude
  alerting lists Class B and Class C without a limit; check it there too when the page is made.
- Nearest links `/kln89/operation/alerts/#the-airspace-alert`.

## Notes from navigation

Paths are below `vendor/kln89/kln89/src/` unless they name klncore (2026-12-28).

- `ESA` on ALT 1 covers in OBS mode the way to the active waypoint only (`data/navdata/AltitudeMinimums.ts:84-89`); Modes of operation says so and links the ALT chapter without an anchor.
- A change to OBS mode sets VNAV back to the active waypoint (`data/Vnav.ts:109,335-342`; read in part, to be checked).

## Notes from nav-pages

Paths are below `vendor/kln89/kln89/src/` (2026-12-28).

- The last line of NAV 1 shows VNAV as `Vnv Off`; `Vnv Armed`; `Vnv --:--` (armed, no time); `Vnv` and minutes and seconds (the countdown); `Vnv` and the advisory altitude without a unit; `Vnv -----` (active, no value)
  (`pages/Nav1Page.tsx:282-307`). The NAV chapter names the choice, shows no screen of it and links `/kln89/operation/vnav/`.

## Notes from approaches

Paths are below `vendor/kln89/` (2026-12-28).

- In approach arm mode and approach active mode the unit raises no airspace alert (`klncore` `AirspaceAlert.ts`, near line 450; from the research, not staged).
- Non-precision approaches, `#press-alt-to-set-baro`, links `/kln89/operation/alerts/#the-baro-setting` (planned). ALT opens ALT 1 with the cursor on the baro setting, a second press ALT 2, a third returns to the page (`kln89/src/pages/MainPage.tsx`, `altPressed`).
- The page also links `/kln89/operation/vnav/`.
