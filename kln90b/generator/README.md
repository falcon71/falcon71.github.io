# Screen generator

Generates the example screens of the manual from the simulated unit. The kln90b source is the git submodule
`vendor/kln90b`, pinned to a commit. Its test harness (`vendor/kln90b/test/harness/`, see `test/README.md` there) boots
the unit headless under Vitest. The design is `kln90b/docs/superpowers/specs/2026-10-21-screen-generator-design.md`.

## Setup

From the repository root:

```bash
git submodule update --init
npm ci --prefix vendor/kln90b
```

The generator uses the Vitest, happy-dom, `@napi-rs/canvas` and MSFS SDK that the submodule's lockfile installs. Nothing
of that is a dependency of `kln90b/package.json`, and the site builds without the submodule.

## Commands

Run them from `kln90b/`:

- `npm run screens` generates all screens (Vitest project `screens`) and, when that succeeds, records the submodule's
  commit in `screens/kln90b-commit.txt`. Extra arguments are Vitest filters, for example `npm run screens -- screens/pages/nav/nav-1`
  for one screen or `npm run screens -- screens/pages/apt` for a package; such a run refuses to start while `screens/kln90b-commit.txt` is missing or names another commit than the submodule's,
  because the screens it does not generate would stay at the old one. Run `npm run screens` without filters then.
- `npm run screens:test` runs the generator's own tests (projects `unit` and `capture`) and the tests of `shared/`
  (project `shared`). Neither the manifest nor its check concerns them.

`generator/run.mjs` calls `runGenerator` of `shared/generator/run.mjs` with this site's submodule and manifest. It first
checks that the submodule is checked out, has its dependencies, sits at the pinned commit and has no local changes. It
then starts the submodule's Vitest with `generator/vitest.config.mts`, with the submodule as working directory, because
the harness resolves `resources/` from `process.cwd()`.

## Layout

- `vitest.config.mts`: the projects it declares, the `.scss` stub, and `resolveFromVendor`, which makes bare imports from files
  of this repository resolve inside the submodule so that there is one copy of Vitest and the SDK.
- `shared/generator/vendorCheck.mjs`: the submodule checks, and `vendorCommit()` for the commit the submodule is at.
- `shared/generator/screensManifest.mjs`: the format of `screens/kln90b-commit.txt`, and what a run of the `screens`
  project does about it (`planScreensRun`).
- `lib/paths.ts`: `SITE`, `REPO`, `SHARED`, `VENDOR` and `SCREENS`, and `screenId` below `SCREENS`
  (`shared/generator/screenId.ts`).
- `lib/generate.ts`: boots the unit, runs the steps, captures the screen and writes its files. It checks the
  explanations against the fields with `shared/site/lib/explanations.ts`, the check the site build runs too.
- `lib/navdata.ts`: turns the newest extract of `shared/navdata/` (`shared/navdata/extract.ts` loads it) into the facilities a screen boots with (`place()`
  gives the position of an ident for a screen's `boot.position`). `shared/wmm/wmm.ts` is the magnetic model.
- `lib/mapElements.ts`: records what the maps draw while a screen is captured, one element per drawing call, with the
  bookkeeping of `shared/generator/mapFrame.ts`; `shared/generator/mapSvg.ts` writes a map as SVG, one group per element.
- `harness-lgpl/`: the copied builders of the harness with the changes made to them, under the LGPL (see its README).
- `tsconfig.json`: type check with `node ../vendor/kln90b/node_modules/typescript/bin/tsc -p generator --noEmit`.
- `test/`: tests of the generator; `*.capture.test.ts` boots the unit and needs happy-dom.

## Describing a screen

`screens/<id>/screen.ts` calls `defineScreen(import.meta.url, {...})` from `generator/api.ts`, which also re-exports what a
description needs from the harness. The id is the path of the folder below `screens/` (`lib/paths.ts`, `screenId`): a
folder with a `screen.ts` is a screen, any other folder a package, nested to any depth, and every folder name of the id
is lowercase letters, digits and hyphens. A screen folder holds no other screen. See `screens/pages/apt/apt-1-ksea/`, `screens/pages/nav/nav-5-ksea/` and `screens/pages/nav/home-nav-1/`.

- `boot.position`: `place('KSEA')` is an airport, VOR, NDB or fix of the FAA extract by the ident the unit shows;
  `pointFrom(place, bearingTrue, nm)` and `courseDeg(from, to)` place the aircraft relative to it.
- `boot.storage`: `savedFlightplan(0, [facility('KPDX'), facility('KSEA')])` stores flight plans, which is how the unit
  starts on a route (`facility(ident)` is the extract's facility of an ident).
- `steps`: the front panel of the harness (`u.panel.selectPage`, `cursor`, `enterIdent`, `directTo`, ...), `moveAircraft`
  to give the GPS a track and ground speed, `settle` and `wait` for simulated time. Screens are staged, not flown.
- Steps that several screens share live in `screens/shared/`.
- `fields`: say where each field is with the cells' content, not with their place. A field with a label or fixed text
  gets a regex scoped to its area (`{re: /GS +\S+/, area: 'L'}`); the generator fails when the regex matches nothing or
  more than once, so a layout change in kln90b cannot silently leave the tooltip over the wrong cells. Use a place
  (`{area: 'L', row: 1}`) only for contents that are free: an airport name, the CDI bar, a field that covers a whole
  half.
- A field that the cursor marks is widened to the whole cursor, the run of inverse or flashing inverse cells in its row
  (up to the middle line on a split screen), so the regex only has to find the entry (`/3 YKM7/`). Generation fails
  when one cursor touches two fields.

### Super NAV 5

`showSuperNav5(u)` (from `generator/api.ts`) brings the unit to Super NAV 5, NAV 5 on both sides. Its screen has the
layout `super-nav-5`, needs `show: 'both'` and has no status line. Its text is the area `F` with all seven rows: the left
column in columns 0-5, and the message indicator (`msg` or blanks) and the range of the map in rows 5 and 6 from column
6, over the map. The unit draws those two rows 6 unit pixels right of column 6 (`.super-nav5-mgs-range` in
`KLN90B.scss`), and so must the site. All other cells are blank: they are the map, which is the map side `F`, except
for the two parts the pilot opens:

- **The right menu** (VOR, NDB, APT and the orientation), which the right CRSR opens: `await u.panel.cursor('R')` after
  `showSuperNav5(u)`; `u.panel.inner('R', n)` and `outer('R', n)` move its cursor and change its entries. It is 8
  characters wide in rows 0-3 from column 15 (`ÜVOR:OFF`), opaque, with a border line left of it and below it. Its
  cursor is the inverse run in its row, a field like any other (`{re: /VOR:\S+/, area: 'F', row: 0}`).
- **The direct-to window**, which shows while the right inner knob is pulled out: `await u.panel.scan()`;
  it starts on the active waypoint, and `u.panel.inner('R', 1)` or `-1` steps through the waypoints of FPL 0 (a second
  `scan()` pushes the knob in and closes the window). It is 6 characters wide in row 6 from column 17,
  inverse, empty (six inverse blanks) while there is no waypoint (`{re: /.{6}$/, area: 'F', row: 6}` finds it). The
  open menu takes its place, and pulling the knob closes the menu.

Both are text in the KLN font like the rest, with inverse and flashing as elsewhere; the site draws each as a block of
its own (`kln-snav5-menu`, `kln-snav5-window`), and the map is under them. The site knows a part is open from its
cells: the menu when any cell of its rectangle is not a normal blank, the window when any cell of its row from column 17
is not (the window is inverse even when empty). Text anywhere else over the map still fails.

**Map elements under the menu or the window.** The unit draws them on the canvas, but the opaque menu and window hide
them. A screen needs a field for every element the pilot can see and for none that it cannot, so the capture drops an
element whose map pixels all lie under the menu (map pixels x 76 and right, y 0 to 52, the border line included) or the
window (x 94 and right, y 78 and below). An element that is only partly covered stays, with all its pixels, and needs a
field: the pilot sees the rest of it, and the opaque block on the site hides the part under it. Pixels under the menu or
window are not compared with the map in the coverage check, which is why dropped elements do not fail it. The rectangles
are in `coverOf` in `lib/capture.ts`.

### Map fields

Every element the unit draws on a map (NAV 5, Super NAV 5, APT 3) is a field too. From the steps of a screen to its
capture, the generator records each drawing call of the map (an icon, a label, a flight plan line or arrow, a plain
line, an arc) and the map pixels it lit; the last frame the map finished before the capture's last read counts. NAV 5
and Super NAV 5 redraw on every display tick, APT 3 only when its page opens. Each element is described in one line:
the kind and its arguments, with each point named after the place of the extract it equals (an airport ident first,
then a VOR, an NDB, a fix) and written as `lat,lon` otherwise, for example `icon % KSEA`, `arrow 47.1172,-122.3118 KSEA` and
`icon $ 47.1172,-122.3118`. A description that repeats on a map gets ` #2`, ` #3`.

The unit draws its maps on a canvas four times the size of the map and shows the canvas itself. A map pixel is a block
of 4 x 4 canvas pixels, lit when at least half of them are (`lib/mapBlocks.ts`): the lines and icons fill whole blocks,
but the map font draws each label one canvas row below its block, and lighting a block for any pixel would draw every
stroke of a letter two map pixels thick where the pilot sees one.

- A map field names the map side, `L` or `R` for the map of a half page and `F` for the full-page map of Super NAV 5,
  and a regex over the descriptions: `{id: 'aircraft', find: {map: 'L', draw: /^icon \$ /}}`. It must match exactly
  one element; `many: true` lets it claim several (all legs of a flight plan, say). A field's locators are all text
  locators or all map locators of one side, and the side must be one the screen shows.
- Every element of a map the screen shows must belong to exactly one field. Generation fails on an element no field
  claims and names it (`the element "icon % KSEA" of map L belongs to no field`), so the error of a new screen lists
  the descriptions to write the fields from. An element two fields claim fails naming both.
- The descriptions are also in the map's SVG: `map-<side>.svg` has a
  `<g data-field="..." data-draw="..." data-box="x y w h">` per element, in drawing order.
- The map fields need explanations in `fields.mdx` like the text fields.

### Defaults of a screen

A screen gets these without saying anything; it changes the ones that `boot` offers:

- The start date and time are `DEFAULT_START` of the harness (`vendor/kln90b/test/harness/sim/clock.ts`); `boot.start`
  sets another one.
- The database cycle the unit shows is `DEFAULT_NAVDATA_RANGE` in the same file. A screen cannot change it, and a
  `boot.start` outside that cycle makes the unit boot with an expired database.
- The seed of `Math.random` is 1; `boot.seed` sets another one.
- The last position the unit saved is the boot position (see Messages below); a `storage` of the screen's own wins.
- The unit knows the class B and C airspace and the Centers of the airspace extract (`shared/navdata/README.md`), and its
  airspace alert is off, so that no airspace message covers a screen. `boot.storage` sets `airspaceAlertEnabled: true`
  for a screen that shows the alert; a screen cannot pass `boot.airspaces`.
- The magnetic variation is NOAA's WMMHR2025 evaluated to degree 12 at the start date, at every position. A screen
  cannot change the model, only the start date.

### Messages

The unit warns with POSITION DIFFERS FROM LAST POSITION BY >2NM when its first fix is more than 2 NM from the last
position it saved (the user settings `lastLatitude` and `lastLongitude`, which default to 0). A pilot who last flew from
where the unit starts never sees it, so `generateScreen` seeds both settings from `boot.position` (a `storage` of the
screen's own wins). A step that raises a message (a Direct To or an active flight plan raises ADJ NAV IND CRS) answers it
in the step: `adjustCourseIndicator(u)` turns the course of the external indicator the way a pilot does,
`u.panel.readMessages()` reads any other. Generation fails when the captured screen still flashes `msg` (on Super NAV 5
in its message indicator over the map), and the error names both. A screen that is meant to show `msg` sets
`keepMessages: true`, which only turns that check off; it stages a real pending message, such as an active flight plan
that was not answered with `adjustCourseIndicator`.

## Moving the pin

1. Check out the new commit inside `vendor/kln90b` (it must exist on GitHub).
2. Commit the changed pointer in this repository.
3. Run `npm ci --prefix vendor/kln90b`.
   Copy `harness-lgpl/builders.ts` again from the new commit if it changed, as `harness-lgpl/README.md` says.
4. Run `npm run screens` without filters, which also writes the new commit to `screens/kln90b-commit.txt`, and review the
   diff: a screen file changes only when the screen itself changed, so it shows which screens and which field
   explanations need a look.

## Hardware files

`npm run hardware-files` (`hardware-files.mjs`) reads the public events of `vendor/kln90b/kln90b/HEvents.ts` and writes
`public/downloads/KLN90B-SPADneXt-Events.xml` and `public/downloads/myevents.txt`, the two files that the External
hardware page offers as downloads. The site build reads only those files, not the submodule. Rerun the script whenever
the pin moves and commit the files if they changed.

## Developer lists

The aircraft developer section (`src/content/docs/developers/`) shows lists that are generated from kln90b's source, never
typed: the H events, the LVars, the SimVars and K events the unit writes, the SimVars it reads, and the panel.xml keys with
their values and defaults. The panel.xml keys, the H events and the LVars are written by hand as sections and held to their lists by the build (below); the SimVars and K events are shown as plain lists of names or as tables. The site build reads only the committed files below, not the submodule.

### Commands

Run them from `kln90b/`:

- `npm run developer-lists` reads the pinned submodule (the checks of `run.mjs` apply: checked out, dependencies installed, at
  the pin, no local changes), writes `src/data/developers/generated/` and checks the annotations (below). The submodule's
  TypeScript (`npm ci --prefix vendor/kln90b`) is what reads the source.
- `npm run developer-lists -- --add-annotations` first adds an empty entry to `annotations.json` for each generated name that
  has none (existing entries stay as they are).
- `npm run developer-lists -- --list-unannotated` names the entries whose `meaning` is still empty. The plain run prints how
  many there are.
- `npm run -s developer-lists -- --tag v2.2.0` prints the lists as they are at a release tag and writes nothing; add
  `--no-ports` to leave ports and gating out. See "Release tags" below.
- `npm run check-developer-names` runs the name check on its own. `npm run build` runs it first (`prebuild`).
- `npm run hardware-files` is unchanged. It reads the H events through the same module (`lib/hevents.mjs`) as the lists, so
  that the downloads of the External hardware page and the Controls page cannot disagree.

### Files

`src/data/developers/generated/` holds one file for each list (`h-events.json`, `lvars.json`, `simvars-written.json`,
`k-events.json`, `simvars-read.json`, `panel-keys.json`) and `panel.xml`, the copy of kln90b's `cfg/panel.xml`, byte for byte.
Never edit them; rerun the script. An entry is one line, so that a changed entry is one changed line of the diff.

- **H events**: name and group (the first comment line of the block above it in `HEvents.ts`). The internal events
  (`KLN90B_Internal_*`, which includes the `EVT_KEY` prefix) are left out.
- **LVars**: name; `direction` (`written` by the unit, `read` by the unit, or `both`, decided from the read and write sites, not
  from the section comment of `LVars.ts`); `valueTypes`; `writeVia` and `readVia` (see below); `deprecated`, which is set
  when the comment of the declaration says "deprecated". Nothing else of a comment is read, and its replacement is
  written in the annotations.
- **SimVars written** and **K events written** (`K:` names): name, `valueTypes` (the `SimVarValueType` at the write site) and
  `writeVia`: the ports of the Interconnect it is written through, each with `gated`, which is true for a GPS SimVar that
  `Output.WriteGPSSimVars` switches off (`this.interconnect.gps(port)`). One name written at several sites is one entry.
- **SimVars read**: the same with `readVia`, and `source`: `interface` for what the unit reads through a port of the
  Interconnect, `direct` for what it reads with a plain `SimVar` call outside its receiver model (`ATC MODEL`,
  `E:ABSOLUTE TIME`, `ENG COMBUSTION:1`: the simulator's state, no interface an aircraft provides), `receiver` for what only its
  GPS receiver model reads (the files `RECEIVER_MODEL_FILES` of `lib/sites.mjs`: `Gps.ts`, `AntennaAttitude.ts`,
  `GpsMeasurement.ts`). A name read in several places gets `interface` if any read goes through a port, else `direct`. Without ports (a release before 2.3.0, or `--no-ports`) the two cannot be told apart and the value is `other`. A page
  can filter on it. The SimVars named by a
  panel.xml key (`Input.HeadingInput`, `Input.ElectricitySimVar`) are entries in angle brackets with `dynamic: true`; a name
  with a placeholder (`ENG FUEL FLOW PPH:<i>`) shows the identifier of the template.
- **panel.xml keys**: path, `kind` (`boolean`, `choice`, `string`, `boolean-or-simvar`, and `number` before 2.3.0), `values`,
  `default`, and `inSample`, whether the sample shows it. `TakeHomeMode` and `DebugMode` are on the exclusion list
  `EXCLUDED_PANEL_KEYS` (`lib/panelKeys.mjs`) and appear nowhere. An entry the parser does not read stops the script (a stale
  exclusion), except `DebugMode`, which is no key at the pin (`FUTURE_EXCLUDED_PANEL_KEYS`). Dependencies between keys are plain `if` blocks in the
  parser and are not generated. The default of `getHeadingSimVar` is fixed in the script (without the key the parser reports
  no heading input).

The port is the field of kln90b's `Interconnect` (`navData`, `analogNav`, `arinc429Tx`, ...), or `direct` for a plain
`SimVar` call. `navData` and `rmi` are getters that pick a bus from `Output.DataInterface` and `Output.RmiInterface`.

### What the extraction stops at

A generator fails rather than drops. The extraction knows a small set of declaration forms (the header comments of each
module say which) and stops with the file and line when it meets another: an event or LVar declared differently, a key read
by a getter it does not know, with a path that is no literal, or any `getText`, `getElementsByTagName` or getter call that is not
`this.<getter>(instrumentsTag, "Path", ...)`, a `write` or `read` on a receiver it cannot resolve to a port,
an `LVAR_` constant, an `"L:KLN90B_"` string or template, or a `"K:"` string used in any other way than as the name of a call,
any other `...VarValue` method or `triggerKey` call, `TRIGGER_KEY_EVENT`, a type that is no `SimVarValueType` member, an LVar the
unit never writes or reads, or a sample key the parser does not read. Commented-out code is never seen. After such a stop,
extend the module and its test, or ask the maintainer whether the new form is wanted.

### Annotations

`src/data/developers/annotations.json` is hand-written: what the code does not say by itself. Sections `simVars` (written and read SimVars
share one entry) and `kEvents`, each keyed by name. The panel.xml keys, the H events and the LVars have no annotations: their
pages are written by hand and checked (below). An entry has the text fields `meaning`, `unit`, `values` (range or the meaning of each value), `sign`, `requires` and `notes`; other fields are errors. The text of a field is read from the code by the
annotator, never from a comment that cites the real unit.

The script checks the file against the generated names **both ways**: a generated name without an entry fails, and an entry
that names nothing generated fails. That is how a new, renamed or removed name is noticed after a pin move. An entry with an
empty `meaning` is allowed and counted as not annotated yet; `--list-unannotated` names them.

### The key sections of panel.xml

The keys of `src/content/docs/developers/panel-xml.mdx` are written by hand, one `###` section for each key under `## Keys`,
so that every key is a heading of the table of contents and its prose can carry code formatting and links. A section is the key
path as plain text (`### Input.HeadingInput`; the anchor is Starlight's, `#inputheadinginput`), a blank line, two lines in a
fixed form, a blank line and the meaning as prose. The first line ends in `<br />`, so that they render as two lines.

    **Values:** `true`, `false`<br />
    **Default:** `false`

`check-developer-names.mjs` holds the page to `panel-keys.json` (`shared/generator/developer/panelKeySections.mjs`, tests in
`shared/generator/test/panelKeySections.test.ts`) and fails with the file, the line and the expected text when:

- a key has no section, has a second one, or a section names anything that is no key (also a path in code formatting);
- the sections are not in the order of the list;
- a Values or Default line is not exactly what the list implies. The fixed form by kind: `boolean` and `choice` list each value
  in code formatting, separated by `, `. `boolean-or-simvar` is the same with `a SimVar name` in plain text and, for a key with a
  `trueSimVar`, ends in `; true means <SimVar>` with both in code formatting (`**Values:** `true`, `false`, a SimVar name; `true`
  means `PLANE HEADING DEGREES GYRO`<br />`). `string` is `Text`. Default is the default in code formatting, or `empty` when it
  is empty. `number` (with its limits) and `name` have a form too (`kln89/generator/README.md`); this unit has no
  key of these kinds. A kind not in this list stops the check.

The prose is not checked here; the name check below reads it like any other text. A new, removed, renamed or reordered key, or a
changed value or default, after a pin move fails the build at the page and says what to write.

### The H event and LVar sections

The H events and LVars are hand-written `###` sections too, held to `h-events.json` and `lvars.json` by
`shared/generator/developer/developerSections.mjs` (tests in `shared/generator/test/developerSections.test.ts`). The heading is the name as plain text with its prefix
(`### H:KLN90B_ENT_Push`, `### L:KLN90B_XTK`); headings inside code blocks are ignored. A page that does not exist yet is skipped,
with a note in the output. The messages give file and line.

- `developers/variables.mdx`: every LVar has exactly one section, in the order of the list, and no heading starting with
  `L:KLN90B_` is missing from the list. After one blank line come `**Unit:** <the generated unit><br />` and `**Written by:**
  the unit` (written), `your aircraft` (read) or `the unit and your aircraft` (both). The unit is the one `valueTypes` entry
  as generated; an LVar with more than one stops the check. A deprecated LVar has a third line starting `**Deprecated:**` (the
  `<br />` then moves to the second line); any other has none.
- `developers/controls.mdx`: every H event has exactly one section headed `H:` plus its name, in the order of the list, with no
  fixed lines. LVar sections are optional there: each must be an LVar of the list, at most once, in list order, in the form above.

### The name check

`check-developer-names.mjs` (`shared/generator/developer/nameCheck.mjs`, given the prefix `PREFIX` of `lib/developerFiles.mjs`) reads every page below `src/content/docs/developers/` and fails the build when
it finds a name the generated files and the allow list do not have:

- every `L:KLN90B_...` and `H:KLN90B_...` name, anywhere in the text, code blocks and front matter included, and every bare
  `KLN90B_...` event name (as in `myevents.txt`), which must be an H event;
- a dotted key path (`Input.ExternalSwitches.AppArmSwitchInstalled`) in code formatting or in a code block that is not XML:
  a token of capitalized elements whose first element is the first element of a key path in any case (`Input`, `input`) or
  whose last element is the last element of a key (`Ouput.WriteGPSSimVars`). It must be a key or a parent of one;
- the elements of an XML code block (language `xml`, `html` or none, with an element in it), as a path from `<Instrument>` (a
  fragment without `<Instrument>` is matched at the end of a key path, at an element boundary). A block whose `title` names
  another file and not panel.xml (`title="sound.xml"`) is not panel.xml and is skipped; give any other XML a title of its file;
- the text fields of `annotations.json`, which the tables show on the pages: the same names, and key paths anywhere in the text.
  The panel.xml keys have none (above); their prose is page text and is checked as such.

**Not checked:** the name of a key alone in prose (`AppArmSwitchInstalled`), because one word in code formatting may as well be
a variable or a SimVar; and the `PanelXml` component, which is not text of the page. K events and SimVars are also not
checked.

`src/data/developers/name-allowlist.json` lists names the pages may use that the code does not have, each with a `reason`
(an entry without one stops the check). It starts with `L:KLN90B_Installed`, which the aircraft's package detection snippet
writes and the unit never does. An entry can also be a key path or an element path.

### Components and pages

`DeveloperNames` (`src/components/`) shows a generated list as a plain bulleted list of names in code formatting, in the order of
the file: `<DeveloperNames list="simVarsWritten" gated={true} />`, `<DeveloperNames list="kEvents" />`,
`<DeveloperNames list="simVarsRead" source="interface" />`. `gated` narrows a written list by `Output.WriteGPSSimVars`: gated
means every port the name is written through is gated, and a name with no port is not. A name written through both kinds of
port stops the build unless `PARTLY_GATED` in `src/lib/developerNames.ts` decides it with the reason (`GPS OVERRIDDEN` counts as
gated: its only `true` write is gated, the ungated write only releases it). An entry that is no longer partly gated stops the build too. An entry that is the place of a SimVar named by a panel.xml key
(`<Input.HeadingInput>`) reads "the SimVar named in" and the key, linked to its section on the panel.xml page; a key the list
lacks stops the build. The logic is `shared/site/lib/developerNames.ts`; `src/lib/developerNames.ts` keeps what is this site's:
`PARTLY_GATED`, the page of the panel.xml keys and `NEVER_READ`, the SimVars that the generated list has and the unit never reads,
which the page leaves out. Its reasons are read again after a pin move.

`DeveloperList` shows a generated list merged with the annotations as a table:
`<DeveloperList list="simVarsWritten" names={['GPS WP CROSS TRK']} />`. `list` is `simVarsWritten`,
`kEvents`, `simVarsRead` or `panelKeys`; `names` narrows to those names in that order and stops the build for a name the list
lacks. The logic is `shared/site/lib/developerTable.ts`. `PanelXml` shows the copied `cfg/panel.xml` whole. `DeveloperNames`,
`DeveloperList` and `ChapterContents` render through the components of the same name in `shared/site/components/`; the files in
`src/components/` hand in this site's data.

**Adding a page to the chapter.** Create `src/content/docs/developers/<slug>.mdx` and add `{ label: '...', slug:
'developers/<slug>' }` to the `items` of the group "Aircraft developers" in `astro.config.mjs`, in the order of the section's
index. `ChapterContents` on the overview page then lists it. The group stays empty until then: `ChapterContents` finds the
folder of an empty group from the overview page whose title is the label of the group, and the home page leaves the chapter
out of its list of the manual's chapters (`HOME_EXCLUDED`), because it has its own heading there.

### Release tags

`npm run -s developer-lists -- --tag <tag>` reads the files at the tag with `git rev-parse`, `ls-tree` and `cat-file` (never a
checkout) and prints the lists as JSON, a list entry per line, so that two tags can be compared:

```bash
npm run -s developer-lists -- --tag v2.2.0 --no-ports > /tmp/v2.2.0.json
npm run -s developer-lists -- --tag kln90b_v2.3.0 --no-ports > /tmp/v2.3.0.json
diff /tmp/v2.2.0.json /tmp/v2.3.0.json
```

The release tags are `v2.0.0`, `v2.1.0`, `v2.2.0` and `kln90b_v2.3.0`. Fetch the tags first (`git -C vendor/kln90b fetch
origin --tags`). Releases before 2.3.0 are read too: their parser calls `getOption(tag, "Path", default)`, so a key's kind comes
from the default (`number`, no list of values), and they have no `Interconnect`. **Ports and gating are not derived before 2.3.0:** a release without the `Interconnect`
lists `writeVia` and `readVia` as empty (the writes before it are gated by `if (!writeGPSSimVars)` blocks, which the script does
not read), and a diff against 2.3.0 would otherwise show a gating change that never happened. Use `--no-ports` on both tags to
diff names, types and directions; whether `Output.WriteGPSSimVars` gated a write before 2.3.0 is read from the code by hand.
The annotation checks do not apply to a tag, and nothing is written.

### After a pin move

Run `npm run developer-lists` after `npm run hardware-files`. A stop of the script, or a changed generated file, says which
pages of the section to look at; the update-pin skill lists the steps. Commit the generated files, and the annotations file when it changed.
