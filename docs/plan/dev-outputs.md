# Package dev-outputs (D4)

CDI/HSI; RMI; Autopilot; External annunciators. Topic pages, each self-sufficient; CDI/HSI becomes the example of
its kind, so write it first or have its writer go first. Writers: Sonnet (one per page or two pages each, owning
different files). Reviewers: facts (Opus), cuts. Each page gives its own Self Test values and links Adding the unit
`#testing-the-integration` once.

## CDI/HSI (`developers/cdi-hsi`)

Short. The deviation (`GPS WP CROSS TRK`, meters, filtered, 16 Hz, `Sensors.ts:637`; `GPS CDI SCALING`), the flag
(`GPS IS ACTIVE WAY POINT`, `GPS IS ACTIVE FLIGHT PLAN`, `L:KLN90B_HSI_TF_FLAGS` 0/1/2), the digital cross track
for an EFIS (`L:KLN90B_XTK`), the course (`GPS WP DESIRED TRACK`, `GPS OBS VALUE`, `GPS WP TRACK ANGLE ERROR`).
The course input: the unit reads `Nav OBS:1|2` (`Input.ObsSource`) only while `GPS DRIVES NAV1` is true
(`Sensors.ts` :432-455), which the aircraft toggles with `K:TOGGLE_GPS_DRIVES_NAV1`; otherwise it has no external
course. The course output: `Output.ObsTarget` drives the indicator with `K:VOR1_SET`/`K:VOR2_SET` (:540, :543).
Leg and OBS: `K:GPS_OBS_ON/OFF` (link External annunciators for the switch). Self Test values: the survey gives
XTK −2.5 NM, DIS 34.5, DTK 315°, FROM (`NavCalculator.ts` ~:498-510); check. The wiki names `L:HSI CDI…` and
`L:HSI TF FLAGS`, variables of the aircraft that the code never names: the name check cannot hold them; keep them
only if a snippet from the wiki needs them, as the wiki writes them.

## RMI (`developers/rmi`)

Two or three sentences. `L:KLN90B_GPS_WP_BEARING`, radians, magnetic, 0 without an active waypoint
(`Sensors.ts` :683-685); written also with `Output.WriteGPSSimVars` false. The caution: `GPS WP BEARING` gives the
desired track on a DME arc instead of the bearing (`NavCalculator.ts` ~:519-526), so it cannot drive an RMI. The
code comment and the wiki justify the LVar with a reference to the real manual: never carry that.

## Autopilot (`developers/autopilot`)

Medium. Following the needle (`GPS WP CROSS TRK`); roll steering (`L:KLN90B_RollCommand`, degrees, positive left,
±25; `KLNNavmath.ts:11`, `RollSteeringLaw.ts` :17, :81, :92); the heading input it needs (`Input.HeadingInput`
`true`, `false` or a SimVar name; `L:KLN90B_HeadingInput` at run time; `RollSteeringController.ts` :43-49). The
command is 0 without a heading input, without a path or cross track, below 5 kt groundspeed (:60-64; the wiki
misses the last two) and without power. Self Test: the command sweeps from 0 to −5 (`RollSteeringController.ts:36`).
The simulator's own autopilot: `GPS WP BEARING`, `GPS WP DESIRED TRACK`, `GPS WP CROSS TRK`; `GPS COURSE TO STEER`
is written (0 without a heading input) but, by a code comment, not read by the simulator's autopilot
(`Sensors.ts` :989-1001). `L:KLN90B_IntegrityWarn` may belong here or on CDI/HSI: decide in the package plan.

## External annunciators (`developers/external-annunciators`)

Medium. Lamps: NAV/GPS from `GPS DRIVES NAV1`; ARM bit 1 and ACTV bit 2 of `GPS APPROACH MODE` (so they need
`Output.WriteGPSSimVars`); OBS/LEG from `GPS OBS ACTIVE`; `L:KLN90B_MsgLight`; `L:KLN90B_WptLight` (flashes by
itself). Switches: `H:KLN90B_ApprArm_Push` with `Input.ExternalSwitches.AppArmSwitchInstalled` (without it no APT 8);
`K:GPS_OBS` with `LegObsSwitchInstalled` (the unit then follows `GPS OBS ACTIVE`, `SimVarSync.ts` :49-56). Self Test:
MSG and WPT lit, `GPS APPROACH MODE` 3 (`Sensors.ts` :936-968); `L:KLN90B_AnnunTest` deprecated. The
`Output.ExternalAnnunciators.*Installed` keys declare failures only (link Failures). The wiki's tip on hiding the MSG
lamp of an EFIS while `L:KLN90B_Arinc429OutputTransmitted` is 0: check, and place it here or on Failures.

## Version history (pointers; derive from the tags)

CDI/HSI 2.3.0: Added `L:KLN90B_XTK`; Changed `GPS WP CROSS TRK` filtered, no overshoot (4914b52a); Changed `GPS CDI
SCALING` kept over a NAV flag (91599f8b); Fixed the echo of `K:VOR1_SET` (90e79938), `ObsTarget` on a direct-to in
OBS mode (0e43988c), `L:KLN90B_ObsSource` 0 at run time (fce0ea06), the superflag port (405ac001). 2.2.0 Fixed the
HSI jitter in turns near 180° (e7cc3cad). 2.1.0 Fixed `GPS WP DESIRED TRACK` (00863639).
RMI 2.3.0: Added `Output.RmiInterface`, `Output.RmiInstalled`; Changed written with `WriteGPSSimVars` false
(5b1be7c4); Fixed the Self Test bearing is magnetic (1995926c).
Autopilot 2.3.0: Changed the roll steering law (21211828, 1145e558, 15b5ddd4), 0 without a heading input (6b12091d,
0445b518); Added the heading SimVar and LVar (c2c63af5, 51e5ddea); Changed gating (15b5ab7f). 2.2.0 Fixed turns near
180° (e7cc3cad).
External annunciators 2.3.0: Added the four `…Installed` keys; Deprecated `L:KLN90B_AnnunTest`; Changed
`L:KLN90B_WptLight` flashing (67105ccf); Changed lamps zeroed at power-off (da22243b).

## Where the wiki and the code disagree

The pages follow the code; nothing is filed for the wiki, which this section supersedes (maintainer, 2026-12-14).

- Wiki Autopilot: the roll command is 0 without a heading input; the code also gives 0 below 5 kt and without a
  path (`RollSteeringController.ts` :60-64). Wiki incomplete.
- Wiki RMI: no unit given; the code writes radians.
- Wiki External annunciators: the ARM lamp needs `AppArmSwitchInstalled`; it also needs `Output.WriteGPSSimVars`
  (`FailureCatalog.ts` :75-77).

## Notes from dev-setup (2026-12-14)

- Autopilot, version history: 2.3.0 Changed: `GPS COURSE TO STEER` and `L:KLN90B_RollCommand` are 0 without a heading
  input (moved off the panel.xml page, which had it under `Input.HeadingInput`; check against the tags).
- On the Self Test page the roll command sweeps between 0 and 5 degrees, and only with a heading input; position,
  groundspeed and ETE are no test values (facts reviewer of dev-setup). The topic pages give the Self Test values per
  output; Adding the unit links them from `#testing-the-integration`.
- `L:KLN90B_ObsTarget` is copied without a check (`SimVarSync.ts:62`): a value outside 0 to 2 sends no course while
  the mode logic treats the indicator as driven (`ModeController.ts:350`, `:531`). Not worth filing
  (maintainer, 2026-12-14); CDI/HSI states only the values 0 to 2.

## Notes from dev-lists (2026-12-14)

- **RMI:** the caution "do not drive an RMI with `GPS WP BEARING`" (the comment at `L:KLN90B_GPS_WP_BEARING` in
  `LVars.ts`) belongs here; the Variables page does not carry it. `L:KLN90B_GPS_WP_BEARING` is written whatever
  `Output.RmiInstalled` says (`Interconnect.rmi`).
- **CDI/HSI:** the sign relation of `L:KLN90B_XTK` (positive = fly left) and `GPS WP CROSS TRK`: the code feeds
  `-xtk` to the signal filter (`SensorsOut.setFilteredOutputs`); the SDK sign of `GPS WP CROSS TRK` was not verified.
  Since 2.3.0 `GPS WP CROSS TRK` stops at two full scales and lags (the Variables page's version history).
- The LVars of the section are hand-written sections on the Variables page (`/kln90b/developers/variables/#lkln90b_xtk`
  and so on); `DeveloperList` no longer offers LVar or H event tables. A topic page writes its LVars by hand (the name
  check covers them) and may use `DeveloperList` for SimVars and K events, whose annotations stay.
