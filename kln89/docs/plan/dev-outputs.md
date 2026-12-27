# Package dev-outputs (D4)

CDI/HSI; RMI; Autopilot; External annunciators. Needs dev-lists. Writer: Sonnet. Reviewers: facts (Opus), cuts.
`kln90b/docs/plan/dev-outputs.md` says how the KLN 90B's pages are built; CDI/HSI there is the example of a topic
page.

| Page | Made from | Carry-over, and what to check in the code |
| --- | --- | --- |
| CDI/HSI (`developers/cdi-hsi`) | `developers/cdi-hsi.mdx` | Copy and rework. The TO/FROM variable has a state the KLN 90B's lacks (`vendor/kln89/kln89/src/data/ToFromOutput.ts`); the course input is the same (`vendor/kln89/klncore/src/inputs/IndicatorInputs.ts`); the unit sets no course on the indicator, so the KLN 90B page's part on the course output goes; the deviation and flags in `vendor/kln89/kln89/src/data/NavOutputs.ts` |
| RMI (`developers/rmi`) | `developers/rmi.mdx` | Copy with name changes; the KLN 90B page's sentence on a failed output goes |
| Autopilot (`developers/autopilot`) | `developers/autopilot.mdx` | Copy and rework. No roll steering, so the page's alternatives are fewer and its opening sentence changes; the output for a flight control system on the final approach is new (`vendor/kln89/kln89/src/LVars.ts`, `vendor/kln89/kln89/src/data/NavOutputs.ts`); the heading input serves the map and the wind, not steering (`vendor/kln89/kln89/src/settings/KLN89BPlaneSettings.ts`) |
| External annunciators (`developers/external-annunciators`) | `developers/external-annunciators.mdx` | Copy and rework. No key says which annunciator or switch is installed; the approach switch works without one (`vendor/kln89/kln89/src/pages/MainPage.tsx`); no external switch for leg and OBS mode, the unit has a button; the lamp of the altitude alert is new |

The anchors are the KLN 90B's where the section stays (`#course-input-and-output`, `#deviation-and-flags`,
`#switches`, `#annunciators`); `#roll-steering` goes.

Each page gives its own Self Test values and links Adding the unit, `#testing-the-integration`, once.

## Notes from dev-setup

Read in the code by its researcher and its facts reviewer; check before writing. Paths below `vendor/kln89/kln89/src/` unless named.

- **The Self Test page's values:** `GPS WP CROSS TRK` 4,630 m, `GPS CDI SCALING` 9,260 m, `L:KLN90B_HSI_TF_FLAGS` 2,
  `L:KLN90B_GPS_WP_BEARING` and `GPS WP BEARING` 130° in radians, `GPS WP DESIRED TRACK` 315° in radians and `GPS OBS VALUE` 315, both in
  leg and in OBS mode, `GPS WP DISTANCE` 34.5 NM in meters, `L:KLN90B_MsgLight` and `L:KLN90B_WptLight` true and steady,
  `GPS APPROACH MODE` 3, `L:KLN90B_AltAlert` true with `Output.AltitudeAlertEnabled`, `L:KLN90B_FcsLocEng` false
  (`vendor/kln89/klncore/src/data/navdata/NavCalculator.ts`, `data/NavOutputs.ts`, `controls/StatusColumn.tsx`). There is no roll value.
- **Why there is no roll steering:** the KLN 89 has no ARINC 429 output. Autopilot says so in a clause (house rules, section 7).
- **A pin difference:** `GPS OBS VALUE` on the Self Test page in OBS mode; the released KLN 90B sends the selected course.
- **`L:KLN90B_FcsLocEng`** is no lamp but an output for a flight control system. It belongs on Autopilot, where Differences links it.
- **`L:KLN90B_MsgLight`** does not flash for a scratchpad message; the KLN 90B's flashes for a status line message.
- **The variation of the magnetic outputs** is that of the approach's airport while a waypoint of an approach is active
  (`data/navdata/KLN89BMagvar.ts`, `getNavigationMagvar`).
- **A LEG/OBS switch of the aircraft** has no input: the unit reads no `GPS OBS ACTIVE` and sends `K:GPS_OBS_ON` or `K:GPS_OBS_OFF` every
  second (`data/NavOutputs.ts`).
- Differences links `cdi-hsi/#course-input-and-output`. If the heading loses its second half, change the link with it.

## Notes from dev-lists

Read in the code by its researcher and its facts reviewer; check before writing. Paths below `vendor/kln89/kln89/src/`.

- **The annunciators.** `L:KLN90B_MsgLight` and `L:KLN90B_WptLight` carry the flashing (750 ms on, 250 ms off) and are written every 250 ms. MSG is
  steady while only read messages are listed, WPT during the turn; both are steady on the Self Test page (`controls/StatusColumn.tsx`).
- **`L:KLN90B_AltAlert`** does not pulse with the tones: true from the first tone to the end of the last (`data/NavOutputs.ts`, the audio generator).
- **`L:KLN90B_FcsLocEng`** is true only in approach active mode, not armed and not on the Self Test page (`data/NavOutputs.ts`, `setMode`).
- **The TO/FROM value -1** covers 85 to 95 degrees between the desired course and the bearing and never occurs on a DME arc (`data/ToFromOutput.ts`).
- **An external LEG/OBS switch** on `K:GPS_OBS` is overridden within a second, because the unit sends its mode every second while
  `Output.WriteGPSSimVars` is `true`. panel.xml has it under Troubleshooting (`#troubleshooting`).
