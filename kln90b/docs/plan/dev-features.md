# Package dev-features (D5)

Flight plan; Altitude alert sound; Failures. Topic pages. Written by one writer (Sonnet) from the survey, without a
separate researcher; reviewed in two passes, facts (Opus) and cuts (Opus), and the fixes checked once more.

## As written (2026-12-16)

No page shows a screen and none has a troubleshooting section.

- **Flight plan** (`developers/flight-plan`): the snippet and the `Output.WriteGPSSimVars` requirement first, Plan 0
  (`#plan-0`), Direct-to (`#direct-to`, OBS mode included), SimVars (`#simvars`), EFB (`#efb`: one sentence and the link to
  the pilot's page), Version history.
- **Altitude alert sound** (`developers/altitude-alert-sound`): the two sound IDs, `Output.AltitudeAlertEnabled`, the
  caution, Volume (`#volume`), Self Test (`#self-test`), Version history.
- **Failures** (`developers/failures`): Parts that can fail (`#parts-that-can-fail`), Failed outputs (`#failed-outputs`),
  Detecting a silent output (`#detecting-a-silent-output`, the transmitted LVars and the MSG annunciation of an EFIS),
  Version history.

## The snippet in the simulator (2026-12-16)

Tried through the debugger in the page of a GNS 430, with the unit's own SDK 2.3.3: plan 0 is missing without
`requestSync()`, arrives about 120 ms after it, and then follows an inserted waypoint, a direct-to, its cancellation and
OBS mode on and off. Three things the review had not found:

- **The SDK version matters.** With the SDK the GNS page itself loads, `copyFrom` throws on the unit's answer: the private
  names of `FlightPlan` differ, and the answer carries them as JSON. The page names the version; **it is checked at every
  pin move**.
- The calculator needs options. With none, `calculate` fails in the console only. As a replica it takes the unit's.
- `GPS WP NEXT ID` and `GPS WP PREV ID` read empty on a normal leg although the unit writes them: the simulator cannot set
  string SimVars from JavaScript (reported on its developer support forum, topic 16759). Not filed (maintainer,
  2026-12-16); Flight plan and Variables mark both names and link the report.

## Decisions

- **The point 1,000 NM away in OBS mode is a feature** (maintainer, 2026-12-16): an EFIS draws the course line with it. It
  is not filed.
- The table of what each failed port silences, the list of the navigation data SimVars and the bits of
  `GPS APPROACH MODE` at a failed annunciator were written and cut: a developer builds nothing from them.
- The EFB section does not name `AppArmSwitchInstalled`: without it the unit loads no approach at all, from no source.
- `GPS ETA` and `GPS WP ETA` are explained on no page, so the `kln90b#599` comment has no place in the section.

## Changes to earlier pages

- RMI, and `Output.RmiInstalled` on panel.xml: the failure also needs `Output.RmiInterface` `OBI`.
- `ArmInstalled` and `ActvInstalled` on panel.xml: the SimVar and the failure need `Output.WriteGPSSimVars` `true`.
