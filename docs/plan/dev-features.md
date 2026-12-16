# Package dev-features (D5)

Flight plan; Altitude alert sound; Failures. Topic pages. Writers: Sonnet. Reviewers: facts (Opus), cuts. Example:
CDI/HSI.

## Package plan (2026-12-16)

Written by one writer (Sonnet) from the survey below, without a separate researcher, as in dev-outputs. No page shows a
screen. The sections settle what the survey leaves open:

- **Flight plan:** the wiki's snippet first, with its two undefined names explained in one sentence each, not
  completed by new code; plan 0 and what it leaves out; the direct-to (`#direct-to`); the SimVars for an aircraft
  without JavaScript (`#simvars`); the EFB (`#efb`), at most three sentences: only what depends on a key. Version history.
- **Altitude alert sound:** the key, the two sound ids, the volume LVar, the caution, the Self Test as the way to try it
  (`#self-test`). Version history.
- **Failures:** one table, what can fail and the keys it needs (`#parts-that-can-fail`), with only the failures that
  depend on a key; then the two transmitted LVars and what the outputs do while their port is failed
  (`#failed-outputs`), with the tip for the MSG annunciation of an EFIS if the code bears it out. What a failure does for the
  pilot is one link.

Candidates for changes to earlier pages: RMI and the `Output.RmiInstalled` entry of panel.xml say nothing of
`Output.RmiInterface` `OBI`, which the failure also needs.

## Flight plan (`developers/flight-plan`)

Short to medium. The wiki's JavaScript snippet for the `kln90b` planner (`FlightPlanner.getPlanner("kln90b", bus,
{calculator})`, `WTFlightplanSync.ts` :18, :48): plan 0 is FPL 0 (every leg a DF leg, one en route segment), plan 1
the direct-to (an IF at the present position and a DF to the waypoint; `activePlanIndex` 1), the active leg in
`activeLateralLeg` (:140-175); nothing after the missed approach fence and nothing before an arc (:215, :225-235).
The snippet uses `bus` and `calculator` without saying where they come from: say it, or mark a completed snippet for
the maintainer's test. The planner is written only while `Output.WriteGPSSimVars` is true, the unit is on, its nav
data output works and it is not disabled (`WTFlightplanSync.ts`, `isSending`); power-off or a failed output empties
it. Without JavaScript: `GPS FLIGHT PLAN WP COUNT`, `GPS FLIGHT PLAN WP INDEX`, `GPS WP NEXT ID|LAT|LON`,
`GPS WP PREV VALID|ID|LAT|LON` (`Sensors.ts` :822-870). The EFB: the unit answers a route request with FPL 0
(`KlnEfbSaver.ts`) and takes a route from it (`KlnEfbLoader.ts`); the pilot manual owns the pilot's side
(`/kln90b/operation/flight-plans/#loading-a-route-from-the-efb`). Decide in the package plan whether the EFB passes
the test of section 5 for a developer (only its dependency on `WriteGPSSimVars` and on APT 8 may).

## Altitude alert sound (`developers/altitude-alert-sound`)

Short. No sound.xml snippet: the maintainer cannot try one either, because it needs sound files and the
aircraft's sound project (maintainer, 2026-12-14). The page gives the names the unit uses and links the SDK
documentation on avionics sounds for how to add them. The sound ids `kln_short_beep` and `kln_long_beep` (`AudioGenerator.ts` :7-8) in the `AvionicSounds` of the
aircraft's sound.xml (class comment :12-16, `cfg/panel.xml:32`); the volume `L:KLN90B_AlertVolume` (0 to 99, the
SET 9 setting) mapped to an RTPC on both sounds; `Output.AltitudeAlertEnabled` must be true (default false;
`AudioGenerator.ts:46`). The same beeps serve the height above airport alert and the Self Test (five short beeps,
`SelfTestRightPage.tsx:149`), so an aircraft with the key true and no sound entries is silent without an error:
caution box candidate.

## Failures (`developers/failures`)

Medium. What the aircraft declares so that a part can fail (eligibility in `failures/FailureCatalog.ts` :44-123):
`Output.ExternalAnnunciators.{Msg,Wpt}Installed` (lamp failures, :70-73); `{Arm,Actv}Installed`, which also need
`Output.WriteGPSSimVars` (:75-77); `Output.RmiInstalled`, only with `Output.RmiInterface` `OBI` (:120);
`Output.DataInterface` `RS232` (RS-232 output, ~:105); `Input.ObsInterface` `Analog` with `Input.ObsSource` not 0
(~:123); `Input.Airdata.IsInterfaced` with `Interface` `ARINC429`; `Input.AltimeterInterfaced` without air data
(~:130-140); the RS-232 input (`rs232InEligible` :44-48). The variables that say an output is silent:
`L:KLN90B_Arinc429OutputTransmitted`, `L:KLN90B_Rs232OutputTransmitted` (false while off, booting until the Self Test
page, or failed; `TransmitterStatus.ts` :62-65). A failed port writes its null state once and then nothing
(`failures/FailureOutputs.ts`), so the outputs freeze at 0 or false, except `L:KLN90B_HSI_TF_FLAGS`, which goes to 0
(flagged) through the superflag port. The unit reads no failure variable of the aircraft. What a failure does for the
pilot: link `/kln90b/operation/failures/`. The wiki's Failures page is a pilot page; its marks for failures the
developer must enable are the pointer.

## Version history (pointers; derive from the tags)

Flight plan 2.3.0: Changed the planner emptied at power-off or a failed output (ce5ae5f1); Changed nothing written
with `WriteGPSSimVars` false (158d3bdb) or while disabled (49983d9b); Fixed procedure removal and a moved arc
(e8074626, e7321762). 2.0.3: Added the direct-to as plan 1 (9f77f646). 2.1.0: a repeated waypoint (3415417f), effect
on the planner unverified.
Altitude alert sound 2.3.0: Added `L:KLN90B_AlertVolume` (2f2939d6); Changed `Output.AltitudeAlertEnabled` default
false (a638ae81).
Failures: new in 2.3.0 as a whole; at most one Added entry, or none.

## Where the wiki and the code disagree

The pages follow the code; nothing is filed for the wiki, which this section supersedes (maintainer, 2026-12-14).

- Wiki Flight plan: no word that the planner needs `Output.WriteGPSSimVars` and a working output; wiki incomplete.
- `cfg/panel.xml:36` and the wiki: only an installed RMI can fail; the code also needs `Output.RmiInterface` `OBI`.

## Notes from dev-setup (2026-12-14)

- Flight plan, version history pointers (facts reviewer of dev-setup; check against the tags): 2.3.0 Added: an EFB
  route loads its SID, STAR and approach (e5270c9b), the approach only with
  `Input.ExternalSwitches.AppArmSwitchInstalled` (efeb860d); point-bearing-distance legs and airways (c8b20a6b). v2.0.3
  changed `WTFlightplanSync.ts` (`git diff v2.0.2 v2.0.3 -- kln90b/services/WTFlightplanSync.ts`), to be read.
- With `Output.WriteGPSSimVars` false the unit still loads a route the EFB sends; only its answer to the EFB's request
  for FPL 0 and its writes to the `kln90b` flight planner stop. panel.xml says so at `#outputwritegpssimvars`.

## Notes from dev-lists (2026-12-14)

- **Failures:** which `L:KLN90B_*` outputs go to their null state when their port fails is in `FailureOutputs.ts`;
  the Variables page leaves it out except for the two transmitted LVars. The port of each write is generated
  (`writeVia[].port`).
- **Flight plan:** the Variables page lists `GPS ETA` and `GPS WP ETA` by name only, so the `kln90b#599` comment has
  no text there; put it beside the text that explains these SimVars, if a page of this package does.
- The LVars are hand-written sections on the Variables page; `DeveloperList` offers only SimVar and K event tables now.

## Notes from dev-outputs (2026-12-15)

- **Failures:** ARM and ACTV can fail only with `Output.WriteGPSSimVars` true (`failures/FailureCatalog.ts` :65-77). A
  stuck ARM or ACTV annunciator can give `GPS APPROACH MODE` 3 in flight, not only on the Self Test page
  (`Interconnect.ts` :234-258).
- **Failures:** the wiki's panel.xml page has a tip to hide the MSG annunciation of an EFIS while
  `L:KLN90B_Arinc429OutputTransmitted` is 0. External annunciators leaves it out; decide here.
- A `panel.xml` fragment needs the `<Name>KLN90B</Name>` line of the sample. The cuts review removed every
  troubleshooting section of dev-outputs as a repetition of the body, and measured tables wider than the column: at most
  three narrow columns.
- The wording for a 0 output is in `docs/plan/dev-outputs.md`, "As written".
