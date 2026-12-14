# Package dev-setup (D2)

Adding the unit to an aircraft; panel.xml. Needs dev-tooling (the panel.xml key list, the include of
`cfg/panel.xml`, the name check). panel.xml is the first reference page and becomes the example of its kind.
Writer: Sonnet. Reviewers: facts (Opus), cuts (Sonnet or Opus). Replaces the README's "Aircraft developers" part and
the wiki page "panel.xml customization".

## Adding the unit to an aircraft (`developers/adding-the-unit`)

Short. The planned sections, to be settled after research:

- The panel.cfg entry (from `vendor/kln90b/README.md`, "Aircraft developers").
- The smallest panel.xml, or none: the unit runs on defaults without one (`KLN90BPlaneSettings.ts` :326-335; check
  by reading, the survey did not run it). The instrument element is found by `<Name>KLN90B</Name>`, exact, no trim
  (:320). Link panel.xml for the rest.
- Testing the integration (planned `#testing-the-integration`): the Self Test page drives every output with fixed
  values; one sentence, the link to the pilot manual's `/kln90b/unit/power-on/#the-self-test-page` and, if a screen
  is needed, the existing screen of that page. The values per output stand on the topic pages.
- Candidates for the test of section 5 (cut unless a developer would integrate wrongly without them): the unit keeps
  its data per aircraft keyed by `ATC MODEL` (`KLN90BCore.ts:179`), so changing that value loses the pilot's flight
  plans and settings; with `ENG COMBUSTION:1` at load the unit skips the Self Test page (`KLN90BCore.ts:609`).

## panel.xml (`developers/panel-xml`)

Long. The committed `cfg/panel.xml` whole, then every key with values, default, effect and requirement (generated
names, values and defaults; effects from the code), then the sections below.

- The value rules and the error page (planned `#invalid-values`): booleans exactly `true` or `false`, case-sensitive
  (:335-348); choices exact after trim (:377-387); a rejected value gets its default and a page at start-up lists
  it (`controls/PanelXmlErrorPage.tsx`, `KLN90BCore.ts` :297-298).
- `Output.WriteGPSSimVars` (planned `#outputwritegpssimvars`): the key is for an aircraft in which another unit is
  the primary GPS and the KLN 90B the secondary, so that the KLN 90B writes none of the simulator's own GPS variables
  and does not interfere; its own `L:KLN90B_*` variables cause no conflict and are written either way (maintainer,
  2026-12-14). In detail, false silences the `GPS …` SimVars, `K:GPS_OBS_ON/OFF`,
  the ARM and ACTV lamps (they are `GPS APPROACH MODE`), the `kln90b` flight planner and the EFB reply; the
  `L:KLN90B_*` outputs and `K:VOR1_SET`/`K:VOR2_SET` are written regardless (`Interconnect.ts`, `WTFlightplanSync.ts`,
  `KlnEfbSaver.ts`).
- Changing keys at run time (planned `#changing-keys-at-run-time`): `Input.ObsSource`, `Output.ObsTarget`,
  `Input.HeadingInput`, `Output.WriteGPSSimVars` and the index of `Input.ElectricitySimVar` are seeded into LVars at
  start (:301-307) and read back every 100 ms (`SimVarSync.ts` :58-79); the other keys are fixed.
- Dependencies (:268-291): `VFROnly` with `AppArmSwitchInstalled` → switch forced false; `VFROnly` with
  `ActvInstalled` → forced false; IFR without `AppArmSwitchInstalled` and `ArmInstalled` → forced false; fuel
  computer with both `…Transmitted` false → reported, not corrected. Without `AppArmSwitchInstalled` no APT 8
  (`PageTreeController.ts:155`) and an EFB route loads no approach (`KLN90BCore.ts:472`). `LegObsSwitchInstalled`
  true: MOD 1 and MOD 2 read-only, the unit stops sending `K:GPS_OBS_ON/OFF` and reads `GPS OBS ACTIVE` instead
  (`NavCalculator.ts:901`, `SimVarSync.ts` :49-56). `Input.Airdata.BaroSource` is ignored without `IsInterfaced`.
  The interface keys, `RmiInstalled` and the `…Installed` annunciator keys only declare what can fail (link Failures).
- `Input.ElectricitySimVar`: the code default is empty, meaning always powered (:168, `PowerSupply.ts:48`); the
  sample shows `CIRCUIT ON:1`. Index form `:\d+$` (:8). A power loss shorter than 1.5 s does not switch the unit off
  (kln90b commit f279e487).
- `Input.HeadingInput`: `true`, `false` or the name of a SimVar in degrees (a letter first, a space or colon in it, no
  colon at the end) (:356).
- `BasePath` is missing from the sample and belongs to Bundling. `TakeHomeMode` and `debugMode` are unsupported and
  appear nowhere (maintainer, 2026-12-14).

## Version history (pointers from the survey; derive every entry from the tags)

panel.xml, 2.3.0: Added `Input.Airdata.Interface`, `Input.ObsInterface`, `Input.HeadingInterface`,
`Output.RmiInterface`, `Output.DataInterface`, `Output.RmiInstalled`, `Output.ExternalAnnunciators.*Installed`;
Added a SimVar name for `Input.HeadingInput` (51e5ddea); Changed: invalid values rejected with the error page
(da0e9478); Changed: `Output.AltitudeAlertEnabled` default false (a638ae81); Changed: no APT 8 without
`AppArmSwitchInstalled` (9ad4d298); Changed: `BaroSource` ignored without `IsInterfaced` (8b24d2ec); Changed: index
form of `ElectricitySimVar` (3d75a647); Changed: power ride-through (f279e487); Changed: `FOBTransmitted` false counts
down the entered fuel (141fcf49); Fixed: imperial gallons by fuel type (3f961bea). 2.0.3: Changed: fuel on board read
from `FUEL TOTAL QUANTITY WEIGHT EX1` (66204f4a). Adding the unit: no change found.

## Where the wiki or the sample and the code disagree

The pages follow the code; nothing is filed for the wiki, which this section supersedes (maintainer, 2026-12-14).

- `cfg/panel.xml` and the wiki say `ArmInstalled` requires `AppArmSwitchInstalled`; the code resets it only for an
  IFR unit (:279), so with `VFROnly` true it stays (and can fail, `FailureCatalog.ts:75`).
- The wiki's description of `Input.ObsSource` reads `Nav OBS:n` unconditionally; the code reads it only while
  `GPS DRIVES NAV1` is true (`Sensors.ts` :432-455).
- The wiki's `WriteGPSSimVars` list names `GPS OBS ACTIVE` as written; the code sends `K:GPS_OBS_ON/OFF`
  (`Sensors.ts` :932-965).
- The wiki does not give the default of `Output.AltitudeAlertEnabled`; it is false since 2.3.0.
