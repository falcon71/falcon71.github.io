# Package set-cal (14)

The SET chapter; Trip planning and calculators; the CAL chapter. Needs receiver-oth, because nearly every SET page
is the setting of a function another page owns. Researcher and writers: Sonnet. Reviewer: Opus.
`kln90b/docs/plan/set.md` and `kln90b/docs/plan/trip-planning.md` say how the KLN 90B's pages are built.

| Page | Made from | What to check in the code (`vendor/kln89/kln89/src/`) |
| --- | --- | --- |
| SET chapter (`pages/set`) | `pages/set.mdx` | The pages have other numbers and partly other content (`pages/Set1Page.tsx` to `Set12Page.tsx`): each section of the KLN 90B chapter is taken to the page that has its setting. The system time zone is owned here, `#the-time-zone`, which the NAV and FPL chapters already link. **New pages:** the first character of an entry, the bus voltage monitor with its message (`data/BusMonitor.ts`), the minimum brightness. The units of measure are owned here (`pages/Set8Page.tsx`, `data/UnitFormat.ts`). The database update stops where the simulator cannot go on (`Set3Page.tsx`). The page of fictitious settings carries the Simulator only box |
| Trip planning and calculators (`operation/trip-planning`) | `operation/trip-planning.mdx`; `pages/tri.mdx` | Trip planning is done on two CAL pages, between waypoints or along a flight plan (`data/Trip.ts`, `pages/CalTripPage.tsx`); the KLN 90B page's sections on the safe altitude and the airspaces along a route go. The KLN 90B page's sections on the time zone and the flight timer are owned by the SET and NAV chapters here (`controls/selects/ZoneSelect.tsx`, `data/FlightTimer.ts`); what the page keeps of them is a sentence and the link |
| CAL chapter (`pages/cal`) | `pages/cal.mdx`; `pages/tri.mdx` | Other numbers and another set of calculators (`pages/CalTripPage.tsx`, `Cal3Page.tsx`, `CalAirPages.tsx`, `Cal7Page.tsx`, `Cal8Page.tsx`): a calculator the KLN 89 lacks goes, and the alarm with the elapsed time is new (`data/CalTimers.ts`). The survey did not settle which of the KLN 90B's calculators have a counterpart; the research does |

Whether Trip planning still earns an Operation page, with its tasks on one page type, is decided after the research
(style guide, section 10, "Task pages"). No earlier page depends on the answer: the time zone is owned by the SET
chapter and the flight timer by the NAV chapter (`kln89/docs/manual-plan.md`, "Topic ownership").

## Likely split

The SET chapter as a package of its own, as in the KLN 90B's plan.

## Notes from controls

Paths are below `vendor/kln89/kln89/src/`; found by the research of the package controls (2026-12-27).

- SET 11: 0 to 9, `Default` behind the factory value 4, stops at both ends; at 9 the screen does not dim at all, at 0 it still shows (`pages/Set11Page.tsx:32-63`, `services/BrightnessManager.ts`).
- SET 1: `Ok?` shows only with the cursor on; with a position the measured one returns within a second (`pages/Set1Page.tsx:35-41,113-122`).
- SET 2: the time shown stands still while the cursor is on date or time, and both are no fields while the unit has a position (`pages/Set2Page.tsx:60-75`).
- SET 9 shows `Feature Disabled` without altitude alerting (`pages/Set9Page.tsx:124-127`).
- `Elapsed` on CAL 3 is changed with CLR (reset to 0:00) without a `>` in front (`pages/Cal3Page.tsx:62`).

## Notes from power-on

Paths are below `vendor/kln89/`; found by the research and the review of the package power-on (2026-12-27).

- SET 2 shows, with the zone `LCL`, its offset, and `Mag Var` is a field that CLR changes between `Auto` and a value of your own; the value and the choice are kept for up to five minutes off, the offset for any time (`kln89/src/data/VolatileMemory.ts`, setting `localTimeOffset`). An invalid date brings `Invald` / `Ent`.
- The system time zone is also set on the Initialization page: Power-on and initialization has one sentence and links `/kln89/pages/set/#the-time-zone`, which this package creates. The zones are in `kln89/src/data/Timezones.ts`.
- SET 12 is `SIM SETTINGS`, the acquisition setting; what it does is GPS reception and RAIM's.
- Kept over any time off: the entries of CAL 1, 2 and 4 to 7; forgotten at every power-on: CAL 3 and CAL 8 (`kln89/src/settings/KLN89BUserSettings.ts`, `VolatileMemory.ts`). Power-on and initialization says so.
- The screen `pages/set/set-2-date-entry` exists, with its explanations.

## Notes from waypoints

Paths are below `vendor/kln89/kln89/src/`; found by the research and the review of the package waypoints (2026-12-28).

- SET 5, the first character: A to Z, then 0 to 9; default `A`; changed at once, kept while off (`pages/Set5Page.tsx`). It acts on the first step in every field of a page that takes a waypoint with ENT, the `Ref` fields included, and not on the identifier of a waypoint page, which goes on from the character shown. Waypoints and the database, `#in-a-field-of-another-page`, says what it does; the chapter has the page and the link.
- SET 1, CAL 1, CAL 2 and CAL 8: an unknown identifier opens the creation of a user waypoint. After the approval the cursor of SET 1 is on `Ok?`, on the CAL pages on the next field. CAL 1, CAL 2 and CAL 8 are emptied when their user waypoint is deleted and follow it when it is moved (`data/Trip.ts`, `pages/Cal8Page.tsx:183-195`).

## Notes from nearest-direct-to

Paths are below `vendor/kln89/kln89/src/` (2026-12-28).

- SET 6 is explained as a task in Nearest, `#setting-the-nearest-airport-criteria`; the chapter shows it as a page and links. The screen `pages/set/set-6-cursor` exists.

## Notes from navigation

Paths are below `vendor/kln89/kln89/src/` unless they name klncore (2026-12-28).

- SET 4 is turn anticipation: `ENABLED` (the default) or `DISABLED`, changed at once with the inner knob; ENT and CLR do nothing. The task is Sequencing, `#turning-off-turn-anticipation`; the screens `pages/set/set-4` and
  `pages/set/set-4-cursor` exist. SET 6 on this unit is the nearest airport criteria.
- SET 2, `Mag Var`: the task and the messages are Modes of operation, `#entering-a-magnetic-variation`; the screen `navigation/set-2-magvar` shows the open entry. After more than five minutes off the unit is back on `Auto`.
- The distance unit of SET 8 changes the line `CDI Scale:` of NAV 1 (`9.3km`, `1.9km`, `.56km`) and the message `OBS Waypoint > 370km`.

## Notes from nav-pages

Paths are below `vendor/kln89/kln89/src/` (2026-12-28).

- The flight timer has no setting: it counts above 30 kt with a position, and each power-on clears it (`data/FlightTimer.ts`). NAV chapter, `#the-flight-timer`, owns it; Trip planning links there. CAL 8 and OTH 3 take their destination from
  the same function as NAV 3.
- The NAV chapter links `/kln89/pages/set/#the-time-zone` (planned): NAV 3 changes the system time zone with the cursor on it.
- With SET 8 in kilometers, the ranges of NAV 4 read 2, 4, 6, 9, 13 and so on; the map keeps the scale it has in NM (`data/MapRanges.ts`). The NAV chapter says nothing about it.

## Notes from flight-plans

Paths are below `vendor/kln89/kln89/src/` unless they name klncore (2026-12-28).

- The title of the column on FPL 0 shows the code of the system time zone while the column gives the ETA, and the inner knob on it changes the zone at once (`controls/FlightplanList.tsx:744-779`). The FPL chapter, `#estimated-time-of-arrival`, links
  `/kln89/pages/set/#the-time-zone` (planned).
- The figures beside a flight plan are the FPL chapter's, `#the-column-beside-the-waypoints`; Trip planning links there.

## Notes from vnav-alerts

Paths are below `vendor/kln89/kln89/src/` (2026-12-29).

- SET 7, headed `SUA ALERT`: `ENABLED` (the default) or `DISABLED`; `Buffer:` 0 to 99,900 ft in steps of 100 ft (0 to 30,440 m in steps of 10 m), 500 ft to start with, wraps at both ends; the buffer line is blank with `DISABLED` (`pages/Set7Page.tsx`).
  What the alert does is Airspace and altitude alerting, `#the-airspace-alert`, which also has the steps that turn it off.
- SET 9, headed `Altitude`: `Alert:` `OFF` (the default) or `ON`; with `ON` also `Warn:` 200 to 900 ft in steps of 100 ft (60 to 270 m in steps of 10 m), 300 ft to start with, and `Volume:` 00 to 99, 99 to start with, both wrap; without altitude alerting
  the page shows `Feature Disabled` (`pages/Set9Page.tsx`). The steps are Airspace and altitude alerting, `#altitude-alerting`; the screen `pages/set/set-9-cursor` exists.
- SET 8, the baro unit: inches, `mB` or `hP`; the setting is stored in inches and survives a change of the unit (`data/UnitFormat.ts`). In metric units ALT 1 shows `MSA` and `ESA` in meters, rounded up to 10; ALT 2 takes altitudes in steps of 10 m, the offset in km,
  the groundspeed in km/h and the vertical speed in `mpm` in steps of 10.
- `ESA` of CAL 1 and CAL 2 comes from the same grid and reach as ALT 1's (`pages/CalTripPage.tsx:199-241`): link `/kln89/pages/alt/#minimum-safe-altitudes`. CAL 4 has a baro setting of its own (`pages/CalAirPages.tsx:149-190`). No CAL page computes a vertical speed.

## Notes from receiver-oth

Paths are below `vendor/kln89/kln89/src/` (2026-12-29).

- SET 12, headed `SIM SETTINGS`: `GPS Acq:` with `Fast` (the default) and `Real`; the inner knob changes it at once with the cursor on. `Fast` chosen while the unit has no position starts the search over at once; chosen with a position, and `Real` at any time, it takes effect at the
  next power-on (`pages/Set12Page.tsx`). Its meaning and the steps are GPS reception and RAIM, `#real-and-fast-acquisition`; the page has no screen yet.
- Links planned here: `/kln89/pages/set/#the-time-zone` (OTH 3 changes the system time zone with the cursor on it), `/kln89/operation/trip-planning/#planning-a-trip`, `#finding-the-wind-in-flight`. If Trip planning is folded into the CAL chapter, the OTH chapter's links change.
- CAL 2 keeps its own fuel flow and reserve fuel (`calFuelFlow`, `calReserve`, three digits); no CAL page takes a value of the air data pages. CAL 7 finds the wind; without a heading input its heading is entered. `Headwind` and `Tailwind` of OTH 11 are the groundspeed less the
  true airspeed, as on CAL 7, not the component along the heading.
- SET 8 sets the unit of the GPS altitude and the error on OTH 1, of range and fuel efficiency on OTH 8, of the speeds on OTH 11 and of the altitudes on OTH 12. The fuel unit is the installation's.
- The generator takes `boot.simVars` now, for what the unit reads once at the boot, such as the number of engines.
