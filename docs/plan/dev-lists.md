# Package dev-lists (D3)

Controls; Variables. Both reference pages: complete, generated, with the source file linked on GitHub. Writer:
Sonnet, the same model as panel.xml. Reviewers: facts (Opus), cuts. Example: panel.xml.

## Controls (`developers/controls`)

Medium. The H events by group (generated), what each does in a fragment (hand-written entries of the descriptions
file), and the LVars for hardware and animation.

- Groups and names: `kln90b/HEvents.ts` (survey: POWER, MENU, L KNOB, R KNOB, KEYBOARD, External Devices). Internal
  events are not listed. `H:KLN90B_Power_On`, `H:KLN90B_Power_Off` and the keyboard toggles are meant for hardware.
- Handling: `KLN90BCore.onInteractionEvent` (:226-262), `PowerSupply.ts` :66-80, `pages/MainPage.tsx` :613-656. While
  `L:KLN90B_Disabled` is 1 no H event is processed, power and brightness included (`KLN90BCore.ts` :226-230).
- `L:KLN90B_Brightness`: Number 0 to 1, writable, also written by the unit (`BrightnessManager.ts` :27, :68).
  `L:KLN90B_Power` and `L:KLN90B_RightScan` (Bool) give the knob positions for animation (`PowerSupply.ts` :90,
  :200; `Hardware.ts` :28, :34).
- `H:KLN90B_ApprArm_Push` belongs to External annunciators; list it here and link.
- Link the pilot manual's External hardware page, which offers the event files from the same source.

## Variables (`developers/variables`)

Long. The complete lists: LVars (direction, type, unit, range, meaning), SimVars the unit writes (type, unit,
whether `Output.WriteGPSSimVars` gates it), K events it sends, SimVars it reads. Update rates where a developer must
compensate: everything at 1 Hz, `GPS WP CROSS TRK` at 16 Hz (`TickController.ts` :6-7, `Sensors.ts` :630-637);
override LVars and `L:KLN90B_Disabled` polled every 100 ms (`SimVarSync.ts` :22, :33). All `L:KLN90B_*` outputs are
0 while the unit has no power (`Sensors.ts` :1024-1044).

Facts the survey found only at the write sites (check each):

- `L:KLN90B_GPS_WP_BEARING`: radians, magnetic, 0 without an active waypoint (`Sensors.ts` :683-685).
- `L:KLN90B_HSI_TF_FLAGS`: 0 flagged, 1 TO, 2 FROM (:621-623).
- `L:KLN90B_RollCommand`: degrees, positive left, ±25 (:982-984).
- `L:KLN90B_IntegrityWarn`: true without a valid fix or while RAIM is unavailable at the alert limit (:726).
- `L:KLN90B_XTK`: NM, positive fly left, 0 without an active waypoint (:573).
- `L:KLN90B_AlertVolume`: 0 to 99, the SET 9 volume (`AudioGenerator.ts:29`, `KLN90BUserSettings.ts:230`).
- `L:KLN90B_Arinc429OutputTransmitted`, `L:KLN90B_Rs232OutputTransmitted` (`TransmitterStatus.ts` :62-64).
- `L:KLN90B_AnnunTest`: deprecated, still written (`LVars.ts` :71-74, `Sensors.ts:898`).
- K events: `K:VOR1_SET`/`K:VOR2_SET` (`Sensors.ts` :540, :543, only while `GPS DRIVES NAV1`), `K:GPS_OBS_ON`/`OFF`
  (:932-965).
- SimVar units at the write sites: meters (distance, cross track, scaling), radians (bearings, tracks, DTK, magnetic
  variation, track angle error), m/s, seconds, degrees for position. `GPS COURSE TO STEER` is written as radians with
  the type Number (:1001); check against the SDK. `GPS GSI SCALING`, `GPS VERTICAL ANGLE`, `GPS VERTICAL ANGLE ERROR`,
  `GPS VERTICAL ERROR`, `GPS HAS GLIDEPATH` are constant 0 or false.
- Read: `GPS DRIVES NAV1`, `Nav OBS:1|2`, the heading SimVar, `GPS OBS ACTIVE`, the electricity SimVar, `PRESSURE
  ALTITUDE`, `KOHLSMAN SETTING HG:1|2`, `AIRSPEED TRUE`, `AIRSPEED MACH`, `AMBIENT TEMPERATURE`, `TOTAL AIR
  TEMPERATURE`, the fuel SimVars (`Sensors.ts` :103-206, :336-394), `ENG COMBUSTION:1`, `ATC MODEL`.
- 2.3.0 makes position, groundspeed and track come from the unit's own simulated receiver (kln90b 468468e5): the
  `GPS POSITION …` and `GPS GROUND …` values carry a small modeled error. A caution box candidate (an aircraft that
  uses them for something else than navigation display).

## Version history (pointers; derive from the tags)

Controls: 2.3.0 Added the two keyboard toggles (556232ff); Changed: H events ignored while disabled (e221d7c9). 2.0.2
Added `H:KLN90B_Power_On`, `H:KLN90B_Power_Off` (124b0941); Changed: `L:KLN90B_Brightness` writable (5da81650).
Variables: 2.3.0 Added `L:KLN90B_XTK`, `L:KLN90B_AlertVolume`, `L:KLN90B_HeadingInput`, the two transmitted LVars;
Deprecated `L:KLN90B_AnnunTest`; Changed `L:KLN90B_IntegrityWarn` meaning, `L:KLN90B_WptLight` flashing, receiver
model, `GPS WP DESIRED TRACK` magnetic at the aircraft (78074f75), `GPS COURSE TO STEER` (0445b518), `GPS FLIGHT PLAN WP
INDEX` capped (2ef3e04c), gating changes (15b5ab7f, 5b1be7c4); Fixed outputs zeroed at power-off (da22243b). 2.2.0
Added `L:KLN90B_IntegrityWarn` (8a16a339). 2.1.0 Fixed `GPS WP DESIRED TRACK` (00863639).

## Not on the wiki

`L:KLN90B_IntegrityWarn`, `L:KLN90B_Power`, `L:KLN90B_RightScan`, the K events the unit sends and every SimVar it
reads are on no wiki page; the pages add them.

## Notes from dev-setup (2026-12-14)

Version history pointers the facts reviewer of dev-setup found; check each against the tags before use.

- Controls: 2.0.2 Added `H:KLN90B_Power_On`, `H:KLN90B_Power_Off`; `L:KLN90B_Brightness` read every 100 ms and
  writable from 2.0.2 (`SimVarSync.ts`, `git diff v2.0.1 v2.0.2`). 2.3.0 Added `H:KLN90B_LeftKeyboard_Toggle`,
  `H:KLN90B_RightKeyboard_Toggle`.
- Variables: 2.2.0 Added `L:KLN90B_IntegrityWarn`. 2.3.0 Added `L:KLN90B_XTK`, `L:KLN90B_AlertVolume`,
  `L:KLN90B_Arinc429OutputTransmitted`, `L:KLN90B_Rs232OutputTransmitted`, `L:KLN90B_HeadingInput`; Deprecated
  `L:KLN90B_AnnunTest`; `L:KLN90B_HSI_TF_FLAGS` now an enum 0/1/2 (`LVars.ts`, `git diff v2.2.0 kln90b_v2.3.0`).
- `L:KLN90B_Arinc429OutputTransmitted` is true whenever the unit runs and the ARINC 429 output has not failed,
  whatever `Output.DataInterface` says; only `L:KLN90B_Rs232OutputTransmitted` depends on it
  (`services/TransmitterStatus.ts`, `write`). The annotation of the ARINC 429 LVar ("For an EFIS on the ARINC 429
  bus") may need that.
