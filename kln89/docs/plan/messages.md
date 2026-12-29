# Package messages (15)

Messages; Message page messages; Scratchpad messages; the Glossary page. Needs set-cal, so that every message has
the page that explains its cause. Researcher and writers: Sonnet. Reviewer: Opus. `kln90b/docs/plan/messages.md`
says how the KLN 90B's pages are built.

| Page | Made from | What to check in the code |
| --- | --- | --- |
| Messages (`operation/messages`) | `operation/messages.mdx` | The handler is the core's (`vendor/kln89/klncore/src/data/MessageHandler.ts`); the page and the prompt are the unit's (`vendor/kln89/kln89/src/pages/MessagePage.tsx`, `vendor/kln89/kln89/src/controls/StatusColumn.tsx`). `#scratchpad-messages` takes the place of the KLN 90B page's section on the status line messages. The annunciators the unit drives are fewer |
| Message page messages (`lists/messages`) | `lists/messages.mdx` | Every text is the unit's own, in its own spelling; none is carried over. An entry whose message both units have keeps the meaning and what to do, checked. The texts are spread over the code: the survey lists `vendor/kln89/kln89/src/KLN89BCore.ts`, `kln89/src/data/` (`ModeMessages.ts`, `CourseMessage.ts`, `VnavAlert.ts`, `CalTimers.ts`, `BusMonitor.ts`, `RecycleMessage.ts`, `ProcedureLoad.ts`), `vendor/kln89/kln89/src/settings/KLN89BUserFlightplans.ts` and the core's message classes. The messages that only a failure raises do not exist |
| Scratchpad messages (`lists/scratchpad-messages`) | `lists/status-line-messages.mdx` | The texts and where each is raised: `vendor/kln89/kln89/src/controls/StatusColumn.tsx`, `FlightplanList.tsx`, `controls/selects/WaypointSelector.tsx`, `vendor/kln89/kln89/src/data/UserWaypointCreation.ts`, and single pages |
| Glossary (`lists/glossary`) | `lists/glossary.mdx` | The page over `kln89/src/data/glossary.ts`; this package checks the entries the earlier packages added against the KLN 90B's and against their use |

The researcher makes the list of all texts from the code first; a text found in no source file is a question, not
an entry.

## Notes from controls

Paths are below `vendor/kln89/kln89/src/`; found by the research of the package controls (2026-12-27).

- A scratchpad message is one or two words in inverse video over the lower two lines of the status column for 5 s; a message of one line stands in the bottom line (`controls/StatusColumn.tsx:15-23,209-220`).
- The message prompt hides the enter prompt, also when it is steady; ENT works all the same (`StatusColumn.tsx:342-355`).
- The message page: any knob step closes it and turns the page beneath as well; CRSR closes it and turns the cursor on beneath; Direct To, OBS, NRST and ALT close it and act; CLR and ENT do nothing (`pages/MainPage.tsx:786-832`).

## Notes from power-on

Paths are below `vendor/kln89/`; found by the research and the review of the package power-on (2026-12-27).

- The message of a waypoint that left the database is `WPT  KSEA Deleted`, the identifier right-aligned in five cells (`kln89/src/settings/KLN89BUserFlightplans.ts:29`).
- The unit posts no message about the first position or about a corrected clock. `Data base Error:Publ` / `Data Not Usable` / `Service Required` comes only when the simulator's data never arrives at a start (`kln89/src/KLN89BCore.ts:865-871,1008-1042`).
- `NoSuch` / `Wpt` on the Initialization page is the page's own text and no scratchpad message; in `Ref` of USR 2 it is one, for an identifier no waypoint has.

## Notes from waypoints

Paths are below `vendor/kln89/kln89/src/`; found by the research and the review of the package waypoints (2026-12-28).

- **Anchors that Waypoints and the database and User waypoints link:** in `lists/messages` `#data-base-outdated`, `#recycle-power-to-use`, `#wpt-xxxxx-deleted`, `#data-base-errorpubl`; in `lists/scratchpad-messages` `#d-base-expire`, `#dup-ident`, `#usr-db-full`, `#active-wpt`, `#used-in-fpl`.
- The message page puts a `*` in front of the first line of each message and indents the others by one cell. The sign belongs to the page: the pages written so far quote a message without it.
- Further messages met: `User Data Base Lost` (a stored user waypoint that cannot be read erases them all at the start, `KLN89BCore.ts:595-630`), `Other WPTs Deleted` (beyond ten deleted waypoints), `All Wpt Remarks Used` / `Delete on OTH 5 Page` with the scratchpad message `Remrks` / `Full`, `Invald` / `Ent` on OTH 3.

## Notes from waypoint-pages

Paths are below `vendor/kln89/kln89/src/`; found by the research and the review of the package waypoint-pages (2026-12-28).

- Scratchpad messages of the waypoint pages: `Dup` / `Ident`, `Remrks` / `Full`, `D Base` / `Expire`, `Fpl Is` / `Full`. Message page messages: `All Wpt Remarks Used` / `Delete on OTH 5 Page`,
  `XXXXX Deleted` / `From FPL 0`, `Redundant WPTs In FPL` / `Edit Enroute WPTs` / `As Necessary`.

## Notes from nearest-direct-to

Paths are below `vendor/kln89/kln89/src/` (2026-12-28).

- ENT on the message page does nothing; the KLN 90B's section on showing the nearest airport from the MSG page has no counterpart (`pages/MainPage.tsx:826-828`).
- Planned anchors that Nearest and Direct-to link on Scratchpad messages: `#no-nrst` (`No` `Nrst`, from the menu of the nearest lists) and `#the-direct-to-symbol-and-crs-nnn` (the Direct To symbol and `CRS`, with the course below; about 5
  seconds; `pages/DirectToPage.tsx:46,326-337`).

## Notes from navigation

Paths are below `vendor/kln89/kln89/src/` unless they name klncore (2026-12-28).

- Messages owned by Modes of operation: `Adj Nav Crs to nnn°` (comes back 12 seconds after it was read while the indicator is off), `GPS Course is nnn°` (one-time), `OBS Waypoint > 200nm` (`> 370km` with kilometers),
  `Magnetic Var Invalid` / `Nav Data Referenced` / `To True North`, `Nav Data Referenced` / `To True North` (an entered 0°), `Nav Data Referenced To` / `User-Defined Mag Var`, `Mag Var for Published` / `VOR Being Used` and
  `Mag Var for Published` / `Approach Being Used` (`data/ModeMessages.ts`, `data/CourseMessage.ts`). All but `GPS Course is` last while their cause does.
- Scratchpad messages: `No Act` / `Wpt` (Modes of operation, `#no-act-wpt-in-the-status-column`), `No Apr` / `In Fpl`.

## Notes from flight-plans

Paths are below `vendor/kln89/kln89/src/` unless they name klncore (2026-12-28).

- **Planned anchors linked:** `lists/messages/#wpt-xxxxx-deleted`; `lists/scratchpad-messages/#fpl-is-full` and `#usr-db-full`.
- `Fpl Is` / `Full`: at the first turn of the knob or typed key in a full FPL 0 whose first waypoint is part of the active leg or the direct-to waypoint. A numbered flight plan never shows it; it asks to make room (Flight plans,
  `#fpl-is-full`, `#the-question-to-make-room`).
- `Other WPTs Deleted` stands for the rest after ten named waypoints (`settings/KLN89BUserFlightplans.ts:30`). A leg of an EFB route without a free identifier raises `WPT  CUST Deleted` alone; `USR DB` / `Full` comes only when the user database is full.

## Notes from sid-star

- **Message page messages:** entries for `xxxxx Deleted` / `From FPL 0` (apart from `WPT xxxxx Deleted`, which looks alike), `Redundant WPTs In FPL` / `Edit Enroute WPTs` / `As Necessary` and
  `If Required Select OBS`. Their owners are `/kln89/operation/departures-arrivals/#xxxxx-deleted`, `#redundant-wpts-in-fpl` and `#if-required-select-obs`.
- **Scratchpad messages:** DME arcs links `/kln89/lists/scratchpad-messages/#no-intcpt`; its owner is `/kln89/operation/dme-arcs/#no-intcpt`.

## Notes from approaches

Checked on the unit or in the code (2026-12-28); Non-precision approaches explains each under a heading of its own, except the last.

- `Press ALT To Set Baro`: at each arming from en route; goes once ALT 1 or ALT 2 has been shown. `Arm GPS Approach`: goes with the arming, more than 3 NM from the FAF, or when the FAF is no longer active.
- `RAIM Not Available` / `APR Mode Inhibited` / `Predict RAIM on OTH 3`; `Press GPS APR for NAV` (with a small "for"); `Bad Satellite Geometry` / `And RAIM Not Available` (approach active mode without RAIM).
- Scratchpad messages: `No Apr` / `In Fpl`, `Invald` / `Add`, `Invald` / `Del`.

## Notes from vnav-alerts

Paths are below `vendor/kln89/` (2026-12-29).

- `Vnv Alert`: one-time message; the descent or climb of an armed VNAV begins in about 90 seconds; not given while ALT 2 is shown (`kln89/src/data/VnavAlert.ts`). Owner: VNAV, `#vnv-alert`.
- `Airspace Alert` and `Inside SUA`: three lines each, the second with the name and the type, the third with the limits (`Below`, `Above`, a range or `Unlimited`); they stay while the cause lasts, one for each area (`kln89/src/data/navdata/AirspaceAlertTexts.ts`). Owner: Airspace and altitude
  alerting, `#airspace-alert`, `#inside-sua`.
- `Press ALT To Set Baro` goes when an ALT page, 1 or 2, is shown; it does not come where an air data system supplies the baro setting (`klncore/src/data/ApproachMessages.ts:80-145`). Owner: Non-precision approaches.
- `Altitude Fail`: a unit approved for IFR without an altitude input (`kln89/src/data/ModeMessages.ts:151-166`; from the research, not staged).
- VNAV links `/kln89/operation/messages/#messages-that-stay-while-their-cause-lasts` (planned).

## Notes from receiver-oth

Paths are below `vendor/kln89/` (2026-12-29). Owner: GPS reception and RAIM, `#messages-of-the-receiver`.

- `RAIM Not Available` / `Cross Check Position`: en route or in approach arm mode, RAIM missing for more than 10 seconds; `Bad Satellite Geometry` / `See EPE on OTH 1 page` comes with it when the geometry is the cause (`klncore/src/data/ReceiverIntegrityMessages.ts`; staged). Both
  are lasting messages.
- The unit has no message for a lost position, an error found by RAIM, a corrected clock or a distant first position, and none about the fuel on board.
- Links planned here: `/kln89/operation/messages/#reading-the-messages`, `#messages-that-stay-while-their-cause-lasts`, `/kln89/lists/messages/#altitude-fail`, `/kln89/lists/scratchpad-messages/#active-wpt`, `#used-in-fpl`.

## Notes from set-cal

Paths are below `vendor/kln89/kln89/src/` (2026-12-29).

- `Timer Expired`: the alarm of CAL 3 (`data/CalTimers.ts`), one-time, no tone; explained in `/kln89/pages/cal/#timer-expired`.
- `Low Bus Voltage` / `Check Charging System`: the bus voltage monitor of SET 10 (`data/BusMonitor.ts`), stays while the voltage is below the alert voltage; explained in `/kln89/pages/set/#low-bus-voltage`.
- `Invald` / `Ent` also for a date on SET 2 and CAL 8 that does not exist.
