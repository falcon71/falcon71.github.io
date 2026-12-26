# Package dev-setup (D2)

Adding the unit to an aircraft; panel.xml. Needs dev-tooling (the panel.xml key list, the include of
`cfg/panel.xml`, the name check). panel.xml is the first reference page and becomes the example of its kind.
Writer: Sonnet. Reviewers: facts (Opus), cuts (Sonnet or Opus). Replaces the README's "Aircraft developers" part and
the wiki page "panel.xml customization".

## Adding the unit to an aircraft (`developers/adding-the-unit`), as written

- Before the first heading: the panel.cfg entry (titled `panel.cfg`; `XX` and `$KLN90B_Screen` named under it), the
  power knob binding with the link to Controls, and a caution: the stored data is keyed by `ATC MODEL`.
- panel.xml: the whole sample (`<PanelXml />`), to be adapted, with the link to the keys and the caution that
  `<Name>` is exact. No cut-down panel.xml (maintainer, 2026-12-14: developers start from the whole sample; the unit
  runs on the defaults without a panel.xml, but no page offers that).
- Testing the integration (`#testing-the-integration`): steps from cold and dark (or switching off first after a load
  with `ENG COMBUSTION:1`) to the Self Test page, the topic pages for the values per output, the pilot manual's
  `/kln90b/unit/power-on/#the-self-test-page`, and the screen `power-on/self-test`.
- No version history: nothing on the page changed since 2.0.0.

## panel.xml (`developers/panel-xml`), as written

The first reference page of the section and the example of its kind once approved.

- The sample (`<PanelXml />`, titled `panel.xml`, long lines wrapped), then Keys (`#keys`): a hand-written `###`
  section per key, its plain path as heading (anchor `#inputheadinginput`), `**Values:**` and `**Default:**` on two
  lines, then the meaning as prose with code formatting and links (maintainer, 2026-12-14: the table needed sideways
  scrolling, and headings a component draws reach no table of contents). `shared/generator/developer/panelKeySections.mjs`, run by
  the name check, holds the sections to `panel-keys.json`: one per key, in its order, the two lines exactly. The
  `panelKeys` annotations were moved into the page and removed.
- Invalid values (`#invalid-values`): the rules, the default for a rejected value, the page at load.
- Switching the GPS SimVars off (`#switching-the-gps-simvars-off`): what `Output.WriteGPSSimVars` false stops and
  what is written regardless.
- Changing keys at runtime (`#changing-keys-at-run-time`, the planned anchor kept): the five keys with an override
  LVar.
- Troubleshooting (`#troubleshooting`), Version history (`#version-history`, 2.3.0 and 2.0.3).
- The planned section on dependencies between keys was cut in the cuts review: each dependency is stated in its
  key's entry, in troubleshooting or in the version history.

## Version history

Written on the panel.xml page from the differences between the release tags and checked by the facts reviewer. The
roll command entry of 2.3.0 went to the Autopilot page's history (`kln90b/docs/plan/dev-outputs.md`), the EFB procedures to
Flight plan's (`kln90b/docs/plan/dev-features.md`).

## Where the wiki or the sample and the code disagree

The pages follow the code; nothing is filed for the wiki, which this section supersedes (maintainer, 2026-12-14).

- `cfg/panel.xml` and the wiki say `ArmInstalled` requires `AppArmSwitchInstalled`; the code resets it only for an
  IFR unit (:279), so with `VFROnly` true it stays (and can fail, `FailureCatalog.ts:75`).
- The wiki's description of `Input.ObsSource` reads `Nav OBS:n` unconditionally; the code reads it only while
  `GPS DRIVES NAV1` is true (`Sensors.ts` :432-455).
- The wiki's `WriteGPSSimVars` list names `GPS OBS ACTIVE` as written; the code sends `K:GPS_OBS_ON/OFF`
  (`Sensors.ts` :932-965).
- The wiki does not give the default of `Output.AltitudeAlertEnabled`; it is false since 2.3.0.
