# Package dev-lists (D3)

Controls; Variables. Both are reference pages: complete, checked against the generated lists, with the source file
linked on GitHub. Writer: Sonnet, the same model as panel.xml. Reviewers: facts (Opus), cuts. Example: panel.xml.

## The form (maintainer, 2026-12-14)

The tables of `DeveloperList` scrolled sideways on the site (the LVars 876 px, the SimVars 1,066 px, in a column of
677 px). The maintainer decided:

- **Every name with the KLN prefix** (`H:KLN90B_…`, `L:KLN90B_…`) gets a hand-written `###` section, like the
  panel.xml keys: these names are unfamiliar, need explaining and benefit from links.
- **The simulator's own SimVars and K events** (no prefix) need no explanation, because the SDK documents them. They
  are plain lists of names, generated from the pinned code by a component.

The fixed form of a section, held to the generated lists by the build (`npm run check-developer-names`):

- The heading is the name as plain text with its prefix: `### H:KLN90B_ENT_Push`, `### L:KLN90B_XTK`. The anchors
  are then `#hkln90b_ent_push`, `#lkln90b_xtk`.
- **H events:** no fixed lines; the meaning follows the heading as prose. The `##` headings of the groups are the
  page's own words (the code's groups are POWER, MENU, L KNOB, R KNOB, KEYBOARD, External Devices).
- **LVars:** two lines after one blank line, `**Unit:** <the generated unit><br />` and
  `**Written by:** the unit` | `your aircraft` | `the unit and your aircraft`; a deprecated LVar has a third line
  `**Deprecated:** …` with the replacement. Then the meaning as prose.
- On the Variables page every LVar has exactly one section, in the order of `lvars.json`. On the Controls page the H
  events have one section each, in the order of `h-events.json`, and the LVars for animation and hardware may stand
  there as sections of the same form (a subset, in list order).
- The hand-written text of these sections replaces the `hEvents` and `lvars` entries of
  `kln90b/src/data/developers/annotations.json`, which are removed with this package, as the panel keys were in
  dev-setup. The `simVars` and `kEvents` annotations stay for the tables of the topic pages.

## As written (2026-12-14)

**Controls** (`developers/controls`): no text before the first group. `##` groups Power and brightness, Buttons, Left
knobs, Right knobs, Keyboard mode, GPS APR switch, each H event a `###` section (`#hkln90b_ent_push`); the power,
brightness and scan events link their LVars on Variables. The three LVars for animation and hardware stand only on
Variables (coordinator, after the cuts review: no duplicated sections). Source line, Version history (2.3.0, 2.0.2).

**Variables** (`developers/variables`): LVars (`#lvars`; one opening sentence on the update rates and the values
while the unit is off, then a `###` section per LVar, `#lkln90b_xtk`), GPS SimVars (`#gps-simvars`; every SimVar the
unit writes is silenced by `Output.WriteGPSSimVars` false, so there is one list), K events (`#k-events`), SimVars the
unit reads (`#simvars-the-unit-reads`), Source line, Version history (2.3.0, 2.2.0, 2.1.0, 2.0.3, 2.0.2).

**Tooling:** the sections are checked by `shared/generator/developer/developerSections.mjs` (run by the name check);
`DeveloperNames` renders the name lists and stops on an empty list or on a name written through both a gated and an
ungated port that `PARTLY_GATED` in `src/lib/developerNames.ts` does not decide (only `GPS OVERRIDDEN`, whose ungated
write is a `false` release). The `hEvents` and `lvars` annotations and the matching `DeveloperList` tables are gone.

The pointer "`L:KLN90B_HSI_TF_FLAGS` changed to an enum in 2.3.0" did not hold (the writes are the same in 2.2.0);
no entry.

## Controls (`developers/controls`), as planned

Medium. The H events by group, what each does, and the LVars for hardware and animation.

- Groups and names: `kln90b/HEvents.ts`. Internal events are not listed. `H:KLN90B_Power_On`,
  `H:KLN90B_Power_Off` and the keyboard toggles are meant for hardware.
- Handling: `KLN90BCore.onInteractionEvent` (:226-262), `PowerSupply.ts` :66-80, `pages/MainPage.tsx` :613-656. While
  `L:KLN90B_Disabled` is 1 no H event is processed, power and brightness included (`KLN90BCore.ts` :226-230).
- `L:KLN90B_Brightness`: Number 0 to 1, writable, also written by the unit (`BrightnessManager.ts` :27, :68).
  `L:KLN90B_Power` and `L:KLN90B_RightScan` (Bool) give the knob positions for animation (`PowerSupply.ts` :90,
  :200; `Hardware.ts` :28, :34).
- `H:KLN90B_ApprArm_Push` belongs to External annunciators; list it here and link.
- Link the pilot manual's External hardware page, which offers the event files from the same source.

## Variables (`developers/variables`)

Long. The LVars as sections; the SimVars the unit writes, the K events it sends and the SimVars it reads as
generated lists of names. Which SimVars `Output.WriteGPSSimVars` silences is owned by panel.xml
(`#switching-the-gps-simvars-off`); link it. Update rates where a developer must compensate: everything at 1 Hz,
`GPS WP CROSS TRK` at 16 Hz (`TickController.ts` :6-7, `Sensors.ts` :630-637); override LVars and `L:KLN90B_Disabled`
polled every 100 ms (`SimVarSync.ts` :22, :33). All `L:KLN90B_*` outputs are 0 while the unit has no power
(`Sensors.ts` :1024-1044).

Facts the survey found only at the write sites (check each):

- `L:KLN90B_GPS_WP_BEARING`: radians, magnetic, 0 without an active waypoint (`Sensors.ts` :683-685).
- `L:KLN90B_HSI_TF_FLAGS`: 0 flagged, 1 TO, 2 FROM (:621-623).
- `L:KLN90B_RollCommand`: degrees, positive left, ±25 (:982-984).
- `L:KLN90B_IntegrityWarn`: true without a valid fix or while RAIM is unavailable at the alert limit (:726).
- `L:KLN90B_XTK`: NM, positive fly left, 0 without an active waypoint (:573).
- `L:KLN90B_AlertVolume`: 0 to 99, the SET 9 volume (`AudioGenerator.ts:29`, `KLN90BUserSettings.ts:230`).
- `L:KLN90B_Arinc429OutputTransmitted`, `L:KLN90B_Rs232OutputTransmitted` (`TransmitterStatus.ts` :62-64). The
  ARINC 429 one is true whenever the unit runs and that output has not failed, whatever `Output.DataInterface` says;
  only the RS-232 one depends on it (`services/TransmitterStatus.ts`, `write`).
- `L:KLN90B_AnnunTest`: deprecated, still written (`LVars.ts` :71-74, `Sensors.ts:898`).
- The wiki lists `GPS OBS ACTIVE` as written by the unit; the code only reads it and sends `K:GPS_OBS_ON` and
  `K:GPS_OBS_OFF`.
- 2.3.0 makes position, groundspeed and track come from the unit's own simulated receiver (kln90b 468468e5): the
  `GPS POSITION …` and `GPS GROUND …` values carry a small modeled error. A caution box candidate.

## Version history (pointers; derive from the tags)

Controls: 2.3.0 Added `H:KLN90B_LeftKeyboard_Toggle`, `H:KLN90B_RightKeyboard_Toggle` (556232ff); Changed: H events
ignored while disabled (e221d7c9). 2.0.2 Added `H:KLN90B_Power_On`, `H:KLN90B_Power_Off` (124b0941); Changed:
`L:KLN90B_Brightness` read every 100 ms and writable (5da81650, `SimVarSync.ts`).

Variables: 2.3.0 Added `L:KLN90B_XTK`, `L:KLN90B_AlertVolume`, `L:KLN90B_HeadingInput`, the two transmitted LVars;
Deprecated `L:KLN90B_AnnunTest`; Changed `L:KLN90B_HSI_TF_FLAGS` to an enum 0/1/2, `L:KLN90B_IntegrityWarn` meaning,
`L:KLN90B_WptLight` flashing, receiver model, `GPS WP DESIRED TRACK` magnetic at the aircraft (78074f75),
`GPS COURSE TO STEER` (0445b518), `GPS FLIGHT PLAN WP INDEX` capped (2ef3e04c), gating changes (15b5ab7f, 5b1be7c4);
Fixed outputs zeroed at power-off (da22243b). 2.2.0 Added `L:KLN90B_IntegrityWarn` (8a16a339). 2.1.0 Fixed
`GPS WP DESIRED TRACK` (00863639).

## Not on the wiki

`L:KLN90B_IntegrityWarn`, `L:KLN90B_Power`, `L:KLN90B_RightScan`, the K events the unit sends and every SimVar it
reads are on no wiki page; the pages add them.
