# Package approaches (11)

Non-precision approaches. Needs sid-star. Researcher, writer and reviewer: Opus. `kln90b/docs/plan/approaches.md`
says how the KLN 90B's page is built. Kept at the KLN 90B's size.

## Non-precision approaches (`operation/approaches`)

Made from `kln90b/src/content/docs/operation/approaches.mdx`. Same logic: the approach modes, their conditions and
the scale along the approach are the core's (`vendor/kln89/klncore/src/services/ModeController.ts`,
`vendor/kln89/klncore/src/data/ApproachMessages.ts`, `ReceiverIntegrityMessages.ts`).

- What the pilot sees and does is the unit's own, and is checked statement by statement: the steps of loading
  (`vendor/kln89/kln89/src/pages/Apt8Page.tsx`, `ApproachSteps.tsx`, `vendor/kln89/kln89/src/data/ApproachLoad.ts`), the approach in FPL 0,
  what shows that the approach is armed or active (the unit's screen may show less than the KLN 90B's; the
  annunciators of the aircraft: `vendor/kln89/kln89/src/Interconnect.ts`), the switch of the aircraft (`vendor/kln89/kln89/src/pages/MainPage.tsx`).
- The variation of an approach and its message (`vendor/kln89/kln89/src/data/ModeMessages.ts`).
- RAIM in an approach links GPS reception and RAIM; the prediction is a page of the OTH chapter.
- Availability box: approaches need a unit approved for them. The two rules and the missing ILS approaches as in the
  KLN 90B page, with its two Good to know boxes (style guide, section 11).
- The drawing of the CDI scale along the approach is copied.

## Notes from waypoint-pages

Paths are below `vendor/kln89/kln89/src/`; found by the research and the review of the package waypoint-pages (2026-12-28).

- **Anchors that the APT and ACT chapters link** (all the KLN 90B's): `#the-approach-in-fpl-0` (the owner of the suffixes, for ACT too), `#which-approaches-the-unit-offers`, `#loading-an-approach`,
  `#replacing-an-approach`, `#an-approach-starts-only-at-an-iaf`, `#vectors-to-final`.
- The suffixes are small letters right behind the identifier: `i` IAF, `f` FAF, `m` MAP, `h` MAHP (`data/navdata/ApproachTexts.ts:57-69`); the ACT pages show them too.
- An approach never adds its airport and asks nothing about it: with the airport missing from FPL 0, the approach goes to the end (`pages/ApproachSteps.tsx:217-224`, `data/ApproachLoad.ts:37-60`; deliberate,
  kln90b#536). Say where it goes then. The only questions are the one to replace an approach and the one to make room.
- An approach's name is the same in the list, on its steps and in FPL 0 (`RNAV  34L  KSEA`); runway approaches stand before circling ones.
- A transition may start before the IAF: KTIW's RNAV 17 begins at CARRO, its IAF is JUYCU. The entries after `IAF` are the transitions, named after their first waypoint.

## Notes from nearest-direct-to

Paths are below `vendor/kln89/kln89/src/` (2026-12-28).

- `Used as:`, the question that a direct-to asks when the approach uses the waypoint and FPL 0 holds it more than once, is explained in Direct-to, `#used-as-a-waypoint-of-the-approach-that-fpl-0-holds-more-than-once`: one
  sentence and the link. Its screen is VOR-A of KYKM with the fix YKM.
- Past the missed approach point the Direct To page offers the first waypoint of the missed approach, except from NAV 4 with the inner knob pushed in, which still offers the missed approach point (`pages/Nav4Page.tsx:321-328`). The
  section on the missed approach should say what to check, with the same bug comment as Direct-to (kln90b#653), while the pin has it.

## Notes from navigation

Paths are below `vendor/kln89/kln89/src/` unless they name klncore (2026-12-28).

- The mode annunciation reads `Leg` or the course in every approach mode; only the ARM and the ACTV annunciators tell the approach mode, and the state on OTH 1 (Modes of operation, `#the-mode-annunciations`).
- While the scale narrows, the line `CDI Scale:` of NAV 1 already shows the end value, `1.0nm` or `.30nm` (klncore `data/navdata/CdiScale.ts:25-30`). A knob step on it in approach active mode ends the narrowing at once, kln90b#660; if the page says that the scale narrows until the FAF whatever the pilot does, it needs the comment.
- In approach arm and approach active mode the limits of Sequencing's `#far-off-the-leg` are 1 NM instead of 4 NM (issue 614, a pin difference).
- GPS APR switch without an approach in FPL 0: `No Apr` / `In Fpl` (`KLN89BCore.ts:175,672-673`). `If Required Select OBS` comes 4 NM and `Arm GPS Approach` 3 NM before (`data/ApproachMessages.ts:33-42,66-74`).
- One variation for the whole approach, the one at its airport, in leg and OBS mode, also over a user-defined one. Modes of operation says so and links the page without an anchor.
- Anchors linked: `#arming-the-approach`, `#activating-the-approach`, `#the-cdi-scale-factor-along-the-approach`, `#course-reversals-and-holds-in-an-approach`, `#raim-in-an-approach`, `#the-missed-approach`.

## Notes from nav-pages

Paths are below `vendor/kln89/kln89/src/` (2026-12-28).

- The NAV chapter links `/kln89/operation/approaches/#the-approach-in-fpl-0` and `#raim-in-an-approach` (both planned).
- NAV 4 never draws a leg from the missed approach point on (`controls/map/Nav4Map.tsx`, `drawLines`). On NAV 1 only the active waypoint carries the approach suffix, the waypoint in front of the arrow does not (`pages/Nav1Page.tsx`, `line1`).
  A screen of the map along the RNAV approach to 34L at KSEA exists: `pages/nav/nav-4-approach`.
- The destination of NAV 3 is the missed approach point while it lies ahead; CAL 8, OTH 3 and the fuel pages take theirs from the same function (`getDestination`, klncore `data/flightplan/ActiveWaypoint.ts`).

## Notes from flight-plans

Paths are below `vendor/kln89/kln89/src/` unless they name klncore (2026-12-28).

- **Anchors linked:** `#invald-add-and-invald-del` (the KLN 90B's `#invalid-add-and-invalid-del`), `#the-approach-in-fpl-0`, `#the-missed-approach`, `#changing-or-deleting-an-approach`.
- The header of an approach in FPL 0 is type, runway and airport (`RNAV  32L  KBFI`); with the cursor on it, it reads `CHANGE APPR?`, and CLR changes that to `DELETE APPR?`.
- On an approach waypoint a knob step or a typed key answers `Invald` / `Add` and CLR `Invald` / `Del`; ENT does nothing (`controls/FlightplanList.tsx:759-762,926-945,1063-1065`).
- The fence is `*NO WPT SEQ`; the cursor passes over it. With the waypoint behind it active, FPL 0 starts one row too high (kln90b#656).
- An approach on FPL 0 raises `Press ALT To Set Baro`, which stays while its cause lasts, so a screen shows the message prompt until the cause is removed; `pages/fpl/fpl-0-approach` shows how.

## Notes from sid-star

Paths are below `vendor/kln89/kln89/src/` (2026-12-28).

- **Anchors that SID and STAR procedures and DME arcs link:** `#an-approach-starts-only-at-an-iaf`, `#loading-an-approach`, `#the-approach-in-fpl-0`, `#changing-or-deleting-an-approach`,
  `#invald-add-and-invald-del`.
- An approach, too, deletes the en route copy right in front of it when the approach starts at that waypoint (`data/ApproachLoad.ts`); link `/kln89/operation/departures-arrivals/#xxxxx-deleted`.
- An approach brings no airport along. A STAR to its airport then goes in front of the approach without a question.
- <kbd>CLR</kbd> on the first waypoint of an arc that begins the approach asks `MOVE?`, above 30 kt; every other waypoint of an approach answers `Invald` `Del`. DME arcs owns the exception
  (`#the-dme-arc-waypoint`).
- The header of an approach reads `CHANGE APPR?` and `DELETE APPR?`.
- Screens to start from: `screens/dme-arcs/states.ts` (VOR/DME 27 of KYKM via WIKIK).
