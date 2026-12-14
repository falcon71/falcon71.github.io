# Package dev-tooling (D1)

No page of the section. The package builds what `docs/developer-style-guide.md`, section 4, requires before any page
is written, and the empty chapter the pages go into. It is code, so its writer is an implementer (Sonnet) and its
reviewer (Opus) also verifies the tests by mutation (the maintainer's global rule: a test that stays green when its
subject is broken is a finding).

## What it builds

1. **Generators**, one script `kln90b/generator/developer-lists.mjs` (or one per list, as the implementer finds
   cleaner), run by `npm run developer-lists` in `kln90b/`, writing committed files under
   `kln90b/src/data/developers/`. The site build reads only those files. Each fails rather than drops (guide,
   section 4): every name of the declaration form a script does not foresee stops it.
   - **H events** from `kln90b/HEvents.ts`: name, group. `kln90b/generator/hardware-files.mjs` is the precedent and
     shares the extraction, so that Controls and External hardware cannot disagree (move the extraction into one
     module both use).
   - **LVars** from `kln90b/LVars.ts`: name; written by the unit, read by the unit, or both; deprecated.
   - **SimVars and K events the unit writes**, from the write sites, with the value type at the write site.
   - **SimVars the unit reads.**
   - **panel.xml keys** from the parser `kln90b/settings/KLN90BPlaneSettings.ts`: path, kind, allowed values,
     default.
   - **What cannot be generated** (meaning, unit, range, sign, topic, dependencies): one committed hand-written file
     keyed by name, checked both ways by the generator: it fails when a generated name has no entry or an entry
     names nothing, which is how a changed LVar is noticed (approved by the maintainer, 2026-12-14). An agent
     annotates the entries from the code.
   - **Left out by name:** `TakeHomeMode` and `debugMode` (unsupported, documented nowhere; maintainer, 2026-12-14),
     on an explicit exclusion list, so that any other new key still stops the generator.
   - **A release tag as input.** For the version histories (guide, section 6) the generator can read the files at a
     tag (`git -C vendor/kln90b show <tag>:<path>`, read-only, never a checkout) and print the lists, so that a
     session diffs the lists of two tags. The parser's form before 2.3.0 differs (below); either the script handles
     it or the package says that histories before 2.3.0 are diffed by hand.
2. **The name check**, run by `npm run build`: every `L:KLN90B_…`, `H:KLN90B_…` and panel.xml key path in
   `src/content/docs/developers/` must be in the generated files, or on a committed allow list with a reason. The
   allow list starts with `L:KLN90B_Installed` (written by the aircraft's package detection snippet, never by the
   unit). The check also reads code blocks, except a block of `cfg/panel.xml` included whole.
3. **The components** that show the lists as tables on the reference pages, and the include of `cfg/panel.xml` as
   committed (copied by the generator into the data folder, so the build needs no submodule).
4. **The empty chapter:** the sidebar group "Aircraft developers" after Help in `astro.config.mjs`, with explicit
   slugs in the order of the index; `developers/index.mdx` (hidden overview, one or two sentences, `ChapterContents`,
   the one link to the manual's Contact page). The home page lists the manual's chapters (style guide, section 18);
   decide with the maintainer whether the section appears there under its own heading, and say so in the report.
   `ChapterContents` throws for a group that spans several folders or lacks its overview.
5. `kln90b/generator/README.md`: the commands, the files, the allow list, and the rerun after a pin move. The update-pin
   skill (`.claude/skills/update-pin`) gets the rerun as a step.

## Notes from the survey (2026-12-14), pointers at `kln90b_v2.3.0`

**H events** (`kln90b/HEvents.ts`): `export const EVT_<NAME> = "KLN90B_<Name>";`, one per line, optional trailing
comment. Groups are the nearest preceding comment line (`//POWER`, `//MENU`, `//L KNOB`, `//R KNOB`, `//KEYBOARD`,
`//External Devices`, `//Internal, do not use`); the KEYBOARD comment carries an issue number to strip. Internal
events `KLN90B_Internal_*` are excluded; `EVT_KEY` ends in `:` and is a prefix, not an event. No deprecation marker
exists.

**LVars** (`kln90b/LVars.ts`): `export const LVAR_<NAME> = "L:KLN90B_<Name>";`. Sections `//###Readonly###` (:46)
and `//###Writable###` (:91), but `L:KLN90B_Brightness` is in "Writable" and also written by the unit
(`BrightnessManager.ts:68`), and the override LVars are seeded by the unit from panel.xml (`KLN90BPlaneSettings.ts:301-307`).
Direction must come from the read and write sites, not the section alone. Comments are trailing or leading blocks;
one leading block covers two declarations (:81-88). The only deprecation marker is the word "Deprecated" in the
comment of `LVAR_ANNUN_TEST` (:71-74). Comments hold manual page numbers, issue numbers and bus labels: never carried
to a page or a data file.

**Write sites** (`Sensors.ts` mostly; also `SimVarSync.ts`, `TransmitterStatus.ts`, `BrightnessManager.ts`,
`Hardware.ts`, `PowerSupply.ts`, `AudioGenerator.ts`, `KLN90BPlaneSettings.ts`). Forms: `<alias>.write('NAME',
SimVarValueType.X, v)` where the alias is a local from `this.interconnect.gps(this.interconnect.<port>)`;
`this.interconnect.<port>.write(LVAR_X | 'K:…', …)`; one-line `this.interconnect.gps(this.interconnect.<port>).write(…)`
(`Sensors.ts` :637, :1049, :1098, :1112-1113); `this.interconnect.sim.write('GPS OVERRIDDEN', …)` (`SimVarSync.ts`
:70, :97); direct `SimVar.SetSimVarValue(LVAR_X, …)`. Commented-out `SetSimVarValue('GPS OBS ACTIVE' …)` at
`Sensors.ts` :933-965 must not be caught. One name is written at several sites (null state and live): dedupe. The
port (`kln90b/Interconnect.ts`, class `Interconnect` :269) decides whether `Output.WriteGPSSimVars` gates a write and
which failure silences it; resolving aliases to ports is what lets a list say both. Some values are converted in the
expression (`UnitType…convertTo`), which shows the physical unit.

**Read sites:** `.read('NAME', …)` on ports, some with template strings (`` `ENG FUEL FLOW PPH:${i}` ``,
`Sensors.ts` :199, :206); `SimVar.GetSimVarValue('NAME'`; the dynamic names `this.options.input.headingSimVar` and
`this.settings.input.electricitySimVar`. Reads inside the unit's own receiver model (`Gps.ts`,
`AntennaAttitude.ts`, `GpsMeasurement.ts`) are the simulator's aircraft state, not an interface; decide with the
writer of Variables whether they are listed.

**panel.xml parser** (`KLN90BPlaneSettings.ts` :132-262): `this.getBoolean(tag, "Path", default)`,
`this.getChoice(tag, "Path", CONST, default)` with module constants (`OBS_DEVICES` :104, `BARO_SOURCES` :105,
`FUEL_UNITS`, `FUEL_TYPES`, `AIRDATA_INTERFACES` :109, `HEADING_INTERFACES`, `DATA_INTERFACES`, `OBS_INTERFACES`,
`RMI_INTERFACES`) holding numbers or `const enum` members (:16-48) with the default as a literal or an enum member;
`this.getString(tag, "Path", literal)`; and `getHeadingSimVar`, whose key is a local const before the options
literal (:127) and whose value is `true`, `false` or a SimVar name (:356). The comment at :108 says the first element
is the default; that is wrong for `OBS_DEVICES` (`Input.ObsSource`, default 1). Keys not in `cfg/panel.xml`:
`BasePath`, and `TakeHomeMode` (:135, left out). `debugMode` (:263) is left out too. Dependencies are plain `if` blocks (:268-291) and are not
generated. The parser finds each path element with `getElementsByTagName` (descendants), so the sample's nesting is
documentation, not enforced. Before 2.3.0 the form is `this.getOption(tag, "Path", default)`, type from the default
literal; `cfg/panel.xml`, the parser and `HEvents.ts` do not change between `v2.0.0` and `v2.2.0`.

**Release tags:** `v2.0.0` to `v2.2.0`, then `kln90b_v2.3.0` (the new prefix; the KLN 89 will have its own).
