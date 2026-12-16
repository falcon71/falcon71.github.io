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

## Open

- **The flight plan snippet is to be tried by the maintainer in the simulator before the page is published**; a hidden
  comment stands before it. The wiki's snippet fails when it runs as printed: `getFlightPlan(0)` throws while the
  planner has no plan 0, and a reader created after the unit never gets one without `requestSync()`. The facts reviewer
  ran the new one in node against the SDK's `EventBus` and `FlightPlanner`, not in the simulator.
- **`kln90b#OBS`** stands twice on Flight plan in place of an issue number: in OBS mode plan 1 and the PREV SimVars
  carry a point 1,000 NM before the active waypoint. The maintainer decides whether it is filed.

## Decisions

- The table of what each failed port silences, the list of the navigation data SimVars and the bits of
  `GPS APPROACH MODE` at a failed annunciator were written and cut: a developer builds nothing from them.
- The EFB section does not name `AppArmSwitchInstalled`: without it the unit loads no approach at all, from no source.
- `GPS ETA` and `GPS WP ETA` are explained on no page, so the `kln90b#599` comment has no place in the section.

## Changes to earlier pages

- RMI, and `Output.RmiInstalled` on panel.xml: the failure also needs `Output.RmiInterface` `OBI`.
- `ArmInstalled` and `ActvInstalled` on panel.xml: the SimVar and the failure need `Output.WriteGPSSimVars` `true`.
