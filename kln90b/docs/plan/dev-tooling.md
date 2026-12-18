# Package dev-tooling (D1)

No page of the section. The package built what `docs/developer-style-guide.md`, section 4, requires before any page
is written, and the empty chapter the pages go into. Done 2026-12-14. How each piece is used is in
`kln90b/generator/README.md`, "Developer lists"; this file records what was built and decided, and the notes for the
later packages.

## What was built

- **Generators**, `npm run developer-lists` in `kln90b/` (`generator/developer-lists.mjs`, the extraction in
  `generator/lib/`), writing `kln90b/src/data/developers/generated/`: H events, LVars, SimVars and K events written,
  SimVars read, panel.xml keys, and the byte copy of `cfg/panel.xml`. The H-event extraction is one module
  (`generator/lib/hevents.mjs`) that `hardware-files.mjs` uses as well. Every unforeseen declaration or call form
  stops the generator. `TakeHomeMode` is left out by name; `DebugMode` is on the list of keys left out should they
  appear (it is no key at the pin). A stale exclusion stops the script.
- **Annotations**, `kln90b/src/data/developers/annotations.json`, hand-written: meaning, unit, values, sign,
  dependencies, replacement, keyed by name in sections `hEvents`, `lvars`, `simVars`, `kEvents`, `panelKeys`. The
  generator checks it both ways. Every entry was written from the code and reviewed for facts and cuts in this
  package. A new name after a pin move: `npm run developer-lists -- --add-annotations`, then fill in the entry.
- **Tag mode**, `npm run -s developer-lists -- --tag <tag>`, reads a release through git and prints the lists. Before
  `kln90b_v2.3.0` it reads the old `getOption` parser form but derives no port or gating (`--no-ports` makes two tags
  comparable); the gating of a release before 2.3.0 is read by hand.
- **The name check**, `npm run check-developer-names`, the `prebuild` step of `npm run build`: `L:KLN90B_…`,
  `H:KLN90B_…`, bare `KLN90B_…` events and panel.xml key paths in prose, in code blocks and in the annotations must be
  generated or on `kln90b/src/data/developers/name-allowlist.json` (starts with `L:KLN90B_Installed`). A key's last
  element alone in prose cannot be checked.
- **Components**: `DeveloperList` (a generated list merged with the annotations as a table, filtered by group,
  names or `source`) and `PanelXml` (the sample whole and unedited).
- **The chapter**: the sidebar group "Aircraft developers" after Help, empty (`items: []`), and the hidden overview
  `developers/index.mdx`. `ChapterContents` takes the folder of an empty group from its overview page. The home page
  leaves the group out of the manual's chapter list and links it under its own heading "Aircraft developers"
  (maintainer, 2026-12-14).
- The update-pin skill reruns `npm run developer-lists` after a pin move.

## Decisions

- The reads of the receiver model (`Gps.ts`, `AntennaAttitude.ts`, `GpsMeasurement.ts`) are listed with `source:
  "receiver"`, reads through a port `interface`, other reads `direct`. The Variables page decides which it shows;
  `DeveloperList` filters by `source`.
- The SimVars a panel.xml key names at run time are entries `<Input.HeadingInput>` and `<Input.ElectricitySimVar>`;
  template names read as `ENG FUEL FLOW PPH:<i>`.
- `writeVia` and `readVia` hold the Interconnect port and whether `Output.WriteGPSSimVars` gates the write. The table
  shows the gating, not the port.

## Notes for other packages

- **dev-setup (panel.xml):** the comment of the sample says `Input.ObsSource` is required for approach approval; the
  code bears no such rule out, so the page leaves it out (the sample is still shown unedited). The comment at
  `KLN90BPlaneSettings.ts:108` says the first element of a choice list is the default; for `OBS_DEVICES`
  (`Input.ObsSource`) the default is 1. The generated default is right; do not take defaults from that comment.
  `Input.BaroSource` is read only with `Input.Airdata.IsInterfaced` true (`Sensors.ts`, `Airdata.tick`). A candidate
  for troubleshooting: `Input.AltimeterInterfaced` false and the `ALTITUDE FAIL` message the pilot then gets.
  With `VFROnly` true the parser forces `AppArmSwitchInstalled` false but keeps
  `Output.ExternalAnnunciators.ArmInstalled` (deliberate, `KLN90BPlaneSettings.ts:279`): the ARM annunciator then
  lights only on the Self Test page.
- **dev-lists (Variables):** the wiki lists `GPS OBS ACTIVE` as written by the unit; the code only reads it and sends
  `K:GPS_OBS_ON` and `K:GPS_OBS_OFF`. `GPS ETA` and `GPS WP ETA` are seconds since midnight UTC plus the ETE, not
  wrapped at 86,400 (`data/navdata/NavCalculator.ts`, `eteToEta`); the annotation says so. Filed as kln90b#599
  (2026-12-14). JSON holds no comment, so the Variables page carries `{/* kln90b#599: … */}` beside the table that
  shows these rows, and the annotation is rewritten when the fix lands.
- **dev-features (Failures):** the port of each write (`writeVia[].port`) says which failure silences it; it is
  generated but not shown in the table. Show it there, or add a column option to `DeveloperList`, rather than typing it.
- **dev-packaging (Hot swapping):** the wiki says the unit suspends all internal loops while disabled; in the code
  `SimVarSync` keeps polling every 100 ms, only the ticks and the H events stop.
- **Every page package:** add the page's slug to the sidebar group in `kln90b/astro.config.mjs`, in the order of the
  index; the overview lists it from there.
