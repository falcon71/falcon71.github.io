# Screen generator

Generates the example screens of the KLN 89 manual from the simulated unit. The source is the git submodule
`vendor/kln89`, the `kln89` branch of the kln90b repository, pinned to a commit. That branch is an npm workspace of
the projects `kln89/`, `kln90b/` and `klncore/`; the KLN 89's test harness (`vendor/kln89/kln89/test/harness/`, over
`vendor/kln89/klncore/testing/`) boots the unit headless under Vitest. The design is
`docs/superpowers/specs/2026-12-18-kln89-basics-design.md`.

What this generator shares with the KLN 90B's lies in `shared/generator/`, `shared/navdata/`, `shared/wmm/` and
`shared/site/lib/explanations.ts` (`shared/README.md`); the rest is the KLN 89's own, because it imports from the
submodule or knows the display.

## Setup

Needs Node.js 22.22 or newer. From the repository root:

```bash
git submodule update --init vendor/kln89
npm ci --prefix vendor/kln89
```

The install runs in the root of the checkout, because the branch is a workspace with one `node_modules` there. The
generator uses the Vitest, happy-dom, MSFS SDK and TypeScript that the submodule's lockfile installs. Nothing of that
is a dependency of `kln89/package.json`, and the site builds without the submodule.

## Commands

Run them from `kln89/`:

- `npm run screens` generates all screens (Vitest project `screens`) and, when that succeeds, records the submodule's
  commit in `screens/kln89-commit.txt`. Extra arguments are Vitest filters, for example
  `npm run screens -- screens/power-on/self-test` for one screen or `npm run screens -- screens/power-on` for a
  package; such a run refuses to start while `screens/kln89-commit.txt` is missing or names another commit than the
  submodule's, because the screens it does not generate would stay at the old one. Run `npm run screens` without filters
  then.
- `npm run screens:test` runs the generator's own tests (projects `unit` and `capture`) and the tests of `shared/`
  (project `shared`). Neither the manifest nor its check concerns them.
- `npm run fonts` writes the display's fonts (see "Fonts" below).
- `npm run hardware-files` writes the downloads of the External hardware page (see "Hardware files" below).
- `npm run developer-lists` writes the lists of the aircraft developer section, and `npm run check-developer-names` holds
  its pages to them (see "Developer lists" below).
- `npm run drift` lists the files that no longer agree with the KLN 90B files they were made from (see "The drift check"
  below).
- The type check: `node ../vendor/kln89/node_modules/typescript/bin/tsc -p generator --noEmit`.

`generator/run.mjs` calls `runGenerator` of `shared/generator/run.mjs` with this site's submodule and manifest. It first
checks that the submodule is checked out, has its dependencies, sits at the pinned commit and has no local changes. It
then starts the submodule's Vitest with `generator/vitest.config.mts`, with `vendor/kln89/kln89/`, the unit's
workspace, as working directory, which is where the unit's own tests run.

## Layout

- `vitest.config.mts`: the projects it declares; the `.scss` stub; the plugin of the submodule that imports the map's
  glyph table as text; the alias `@klncore/` into the submodule's core, as the unit's own Vitest config sets it;
  `resolveFromVendor`, which makes bare imports from files of this repository resolve in the submodule's root, so that
  there is one copy of Vitest, the SDK and happy-dom; and the setup files, the unit's own and, for the projects that
  capture screens, `setup/suaOutline.ts`.
- `api.ts`: everything a `screen.ts` imports (see "Describing a screen").
- `lib/paths.ts`: `SITE`, `REPO`, `SHARED`, `VENDOR` (the submodule's root), `UNIT` (its `kln89/`) and `SCREENS`, and
  `screenId` below `SCREENS` (`shared/generator/screenId.ts`).
- `lib/generate.ts`: boots the unit, runs the steps, captures the screen, locates the fields, checks the explanations
  with `shared/site/lib/explanations.ts` (the check the site build runs too) and writes the files.
- `lib/capture.ts`: reads the screen over one blink cycle and merges the reads.
- `lib/fields.ts`: the locators of the text fields and of the map fields, and the widening to the cursor.
- `lib/mapElements.ts`: records what NAV 4's map draws while a screen is captured, one element per drawing call, with
  the bookkeeping of `shared/generator/mapFrame.ts`; `shared/generator/mapSvg.ts` writes the map as SVG.
  `setup/suaOutline.ts` hands it the SUA outlines, which no drawing context plots.
- `lib/navdata.ts`: turns the newest extract of `shared/navdata/` (`shared/navdata/extract.ts` loads it) into the
  facilities, procedures and airspaces a screen boots with, through the builders of `harness-lgpl/` and the core's
  builders of procedures and airspaces. `place()` gives the position of an ident for a screen's `boot.position`.
- `harness-lgpl/`: the copied facility builders of the harness with the additions made to them, under the LGPL (see its
  README).
- `fonts.mjs`: `npm run fonts`.
- `developer-lists.mjs`, `check-developer-names.mjs` and `drift.mjs`, with their modules in `lib/`: see "Developer lists"
  and "The drift check".
- `tsconfig.json`: the type check above.
- `test/`: tests of the generator; `*.capture.test.ts` boots the unit and needs happy-dom.

Two modules of the site belong to the generator as much as to the site, and import nothing, so that the site builds
without the submodule: `src/lib/display.ts`, the constants of the display (its cells, rows, areas, map and page bar,
which `test/display.test.ts` holds against the unit), and `src/lib/screenFile.ts`, the format of `screen.txt`, which
the generator writes and the site reads. Its parser and serializer reject what the display cannot show.

## Describing a screen

`screens/<id>/screen.ts` calls `defineScreen(import.meta.url, {...})` from `generator/api.ts`. The id is the path of the
folder below `screens/` (`lib/paths.ts`, `screenId`): a folder with a `screen.ts` is a screen, any other folder a
package, nested to any depth, and every folder name of the id is lowercase letters, digits and hyphens. A screen folder
holds no other screen. See `screens/pages/nav/home-nav-1/`, whose state other screens can share through
`screens/shared/kpdx-ksea.ts`, and `screens/power-on/self-test/`.

- `boot.position`: `place('KSEA')` is an airport, VOR, NDB or fix of the FAA extract by the ident the unit shows;
  `pointFrom(place, bearingTrue, nm)`, `courseDeg(from, to)` and `distanceNm(from, to)` place the aircraft relative to
  it.
- `boot.storage`: what an earlier session stored. `savedFlightplan(0, [facility('KPDX'), facility('KSEA')])` stores
  flight plans, which is how the unit starts on a route (`facility(ident)` is the extract's facility of an ident).
  `setting('nav4Range')` is the key of a user setting (`{[setting('nav4Range')]: 100}`).
- `boot.start`, `boot.seed` and `boot.panelXml` change the defaults (below).
- `boot.simVars`: SimVars (`{name, unit, value}`) set before the unit's init, after the ones the harness sets itself, for
  values the unit reads only while it starts, such as `NUMBER OF ENGINES`. They last as long as the screen's test.
- `extraFacilities`: a function that returns facilities only this screen has, such as `() => [airport('HOME', lat, lon,
  {name: 'HOME'})]`. It is for a case that no place of the extract shows; the maintainer approves each invented place
  (`docs/style-guide.md`, section 13).
- `steps`: they start at NAV 1, as the boot leaves the unit, and use the harness's front panel (`u.panel.inner`,
  `outer`, `crsr`, `ent`, `clr`, `directTo`, `msg`, ...) and `u.ticks(n)`, display ticks of 250 ms
  (`CALC_TICK` display ticks are one calculation tick). `flyAircraft({lat, lon, altitudeFt, groundspeedKt,
  trackTrue})` puts an aircraft in the sim that flies straight on, so that the unit has a track and a ground speed;
  `moveAircraft(lat, lon)` sets the sim's position, which the receiver takes at its next calculation tick; `wait(ms)` advances the simulated clock. `answerMessages(u)` reads the
  messages (see "Messages").
- Steps that several screens share live in `screens/shared/`, a folder without a `screen.ts`, which the generator
  skips.

### The display and the capture

The display has 4 text rows of 23 cells. The status column is the first 6 cells, the next cell is the divider, and the
page area is the 16 cells right of it. Below the text rows lies the page bar, at a dot column that depends on the page
type. On NAV 4 the page area is a map of 112 by 40 dots, and the text of that page stands on a grid shifted 4 dot rows
down, the shifted grid.

The capture reads the screen on four consecutive display ticks, one blink cycle, and merges the reads, so that a
flashing cell is marked whatever the phase was. A flash is the dark tick of the unit's blink, one display tick in four:
a cell flashes when one read differs from the other three in its look, and every flashing cell of both grids differs on
the same read. The characters are those of the last read, so a clock may tick during the cycle in a cell whose look
stays. Anything else fails with `the screen changed during the blink cycle`, naming the cell and its looks: a look that
differs on two reads, flashing cells dark on different reads, a flashing cell whose character changes, and a page bar or
a presence of the map that changes during the cycle. A page that changes the screen from a timer of its own fails with
it as well: the start-up animation does, until the logo is steady, while the Power-On page flashes its row on the
display tick and captures. A capture holds the text rows, the look of each cell, the dot column of the page bar or that
there is none, and on NAV 4 the shifted grid with its looks and the map's dots.

The looks of a cell, as `screen.txt` writes them: `.` normal, `I` reverse video, `U` underlined (the cursor), `u` the
underline alone, `b` flashing text, `i` flashing reverse video, `c` the flashing cursor. A cell that shows a
combination of looks over the cycle that the merge does not know fails generation, naming the looks, rather than come
out as normal text.

### Text fields

`fields`: say where each field is with the cells' content, not with their place. The areas are:

| Area | What it is | Columns |
| --- | --- | --- |
| `S` | the status column | 0-5 |
| `P` | the page area | 0-15 |
| `F` | the whole row | 0-22 |
| `M` | the shifted grid of the map, over the page area; only on a screen with a map | 0-15 |

Rows count from 0 to 3, columns from 0 within the area. A field with a label or fixed text gets a regex, best scoped to
its area (`{re: /DTK +\d+°/, area: 'P'}`), and to a row where the text repeats (`{re: /^>/, area: 'P', row: 1}`). A
regex without an area is searched in `S`, `P` and, with a map, `M`, never in `F`. The generator fails when the regex
matches nothing or more than once, so a layout change in kln89 cannot silently leave the tooltip over the wrong cells,
and the error shows the captured screen. Use a place (`{area: 'P', row: 1}`, trimmed to the row's non-blank cells, or
cut with `from` and `to`) only for contents that are free. An array of locators gives a field of several parts; fields
must not overlap.

A field that the cursor marks is widened to the whole cursor, the run of underlined cells in its row (`U`, `u` and
`c`), which ends at the edge of the area it starts in, so the regex only has to find the entry. A row without the
divider, on a full-screen page, is one area. Generation fails when one cursor touches two fields.

### Map fields

Every element the unit draws on NAV 4's map is a field too. From the steps of a screen to its capture, the generator
records each outermost drawing call of the map and the dots it lit; the elements of the last frame the map drew count.
The recorder wraps the methods of the core's two drawing contexts (`CoordinateMapDrawContext`, which draws at
positions, and `MapPixelContext`, which draws at dots), the SUA outline and NAV 4's fixed label. A drawing context with
a method the recorder does not know fails generation and names it, so that a new kln89 cannot draw past the recorder.

Each element is described in one line, its kind and its arguments. A position is named after the place of the extract
it equals (an airport first, then a VOR, an NDB, a fix) and written as `lat,lon` otherwise; a dot is written `x,y`:

| Description | What draws it |
| --- | --- |
| `plain <from> <to>`, `line <from> <to>`, `arrow <from> <to>` | a line, a flight plan leg, its arrow, between positions |
| `arc <from> <to>`, `arc <from> <to> dashed`, `arc-arrow <from> <to>` | an arc between positions |
| `label <text> <position>`, `icon <glyph> <position>` | a label or a symbol at a position |
| `plain at <x,y> <x,y>` (with ` dashed`), `arrowhead at <x,y> <x,y>` | a line or an arrowhead between dots |
| `label <text> at <x,y>`, `icon <glyph> at <x,y>` | a label or a symbol at a dot |
| `fixed-label <text>` | a text at its fixed place on the map, such as `ARC` on a DME arc |
| `sua <name>` | the outline of an airspace (`sua SEATTLE CLASS B`) |

For example `plain KPDX KSEA` and `icon ◆ at 56,20`, the aircraft. A description that repeats on a map gets ` #2`,
` #3`. A dot that a later call darkens is taken from its element, and so are the dots the unit darkens under the map's
text; an element left without dots is no element.

- A map field is `{map: true, draw: /^icon \u25C6 /}`, a regex over the descriptions. It must match exactly one
  element; `many: true` lets it claim several (all labels, say). A field's locators are all text locators or all map
  locators, and a map field needs a screen with a map.
- Every element of the map must belong to exactly one field. Generation fails on an element no field claims and names
  it, so the error of a new screen lists the descriptions to write the fields from. An element two fields claim fails
  naming both. The elements must also account for exactly the lit dots of the map.
- The map is written as `map.svg` beside `screen.txt`, a round dot per lit dot and a
  `<g data-field="..." data-draw="..." data-box="x y w h">` per element, in drawing order.
- The map fields need explanations in `fields.mdx` like the text fields.

### Defaults of a screen

A screen gets these without saying anything; it changes the ones that `boot` offers:

- The unit boots powered with the engine running, which shows the frame without the start-up and forces a fix, and
  with a current almanac stored, so that the receiver starts warm.
- The start date and time are `DEFAULT_START` of the harness (`vendor/kln89/klncore/testing/sim/clock.ts`);
  `boot.start` sets another one.
- The database cycle the unit shows is `DEFAULT_NAVDATA_RANGE` in the same file. A screen cannot change it, and a
  `boot.start` outside that cycle makes the unit boot with an expired database.
- The seed of `Math.random` is 1; `boot.seed` sets another one.
- The panel.xml is the harness's minimal one; `boot.panelXml` sets another one.
- The last position the unit stored is the boot position, which the harness stores itself; a `storage` of the screen's
  own wins.
- The unit knows the facilities, procedures and airspaces of the extract (`shared/navdata/README.md`), and its airspace
  alert is off (`setting('airspaceAlertEnabled')`), so that no airspace message covers a screen. `boot.storage` turns it
  on for a screen that shows the alert. A screen cannot pass its own facilities or airspaces.
- The magnetic variation is NOAA's WMMHR2025 evaluated to degree 12 at the start date, at every position
  (`shared/wmm/`). A screen cannot change the model, only the start date.

### Messages

A pending message flashes the message prompt in the status column, in reverse video. Generation fails when the captured
screen shows it. Only the flashing prompt of an unread message fails it, as the flashing `msg` does on the KLN 90B; the
steady prompt of a message that was read and is still valid does not. A step that raises a message answers it in the step, as a pilot does: `answerMessages(u)` presses MSG,
reads every message, sets the course of the external indicator when the unit asks for one with `Adj Nav Crs to`,
presses MSG until the page is back and waits two seconds, so that the unit reads the indicator. The flight plan of
`screens/shared/kpdx-ksea.ts` raises that message. A screen that is meant to show the prompt sets
`keepMessages: true`, which only turns that check off; the screen's steps stage a real pending message.

### Other pages

A screen of another page than NAV 1 gets there with the steps. `api.ts` re-exports what
that takes from the harness: `showPage(u, 'APT', 1)` turns the knobs to a page, `showNearest(u, 'APT')` shows the
nearest airport on its page 1, and `ADJUST_COURSE_DELAY` is how long the unit waits before it asks for the course of
the indicator.

- A full-screen page, such as the message page or the start-up pages, has no status column, divider or page area. A
  regex without an area searches only those, so its fields need `area: 'F'`; the error of a regex that matches
  nothing says so when the screen has no divider.
- The unit boots with the engine running, at NAV 1. The start-up pages are reached by a power cycle in the steps: the
  knob twice (`u.panel.power()`), then `u.advance(ms)`; `START_UP_MS` after the power-on the start-up has run out and
  the Self Test page shows. A capture during the start-up animation fails (see "The display and the capture").
- What the harness has beyond `api.ts` is imported from it (`vendor/kln89/kln89/test/harness/`): `typeIdent` of
  `identEntry.ts` turns an identifier into an entry that has the cursor.
- A state that the steps cannot reach by operating the unit is built from the unit's own objects: `u.props()` gives the
  services the pages work with, and `loseFix(u.props())` of the harness's `pages.ts` takes the position away.
- `pages/nav/home-nav-1` is the screen in the drawing of the unit on the home page (`src/components/Hero.astro`). The
  drawing shows it without its fields; Controls and display shows it with them. A screen that only a drawing shows needs
  no fields and no `fields.mdx`. The site library's tests have generated screens of their own
  (`src/lib/fixtures/`).

## Fonts

The site draws the display as text in the unit's four fonts: the glyphs, reverse video, underlined, and the underline
alone. `npm run fonts` in `kln89/` checks the submodule as `npm run screens` does, calls the unit's `writeFonts` at the
pin and writes the four files to `src/assets/fonts/`. They are committed with the LGPL texts beside them. A changed
file after a pin move means the glyphs changed. `test/fonts.test.ts` compares the committed files with what the font
tool of the pin makes, so `npm run screens:test` fails after a pin move that changed the glyphs until the fonts are
written again.

## Developer lists

The aircraft developer section shows lists that are generated from the unit's source, never typed: the H events, the
LVars, the SimVars and K events the unit writes, the SimVars it reads, and the panel.xml keys with their values and
defaults. The site build reads only the committed files below, not the submodule.

### Commands

Run them from `kln89/`:

- `npm run developer-lists` reads the pinned submodule (the checks of `run.mjs` apply: checked out, dependencies
  installed, at the pin, no local changes), writes `src/data/developers/generated/` and checks the annotations. The
  submodule's TypeScript (`npm ci --prefix vendor/kln89`) is what reads the source.
- `npm run developer-lists -- --add-annotations` first adds an empty entry to `annotations.json` for each generated name
  that has none (existing entries stay as they are).
- `npm run developer-lists -- --list-unannotated` names the entries whose `meaning` is still empty. The plain run prints
  how many there are.

There is no mode for a release tag: the unit has no releases.

### Files

`src/data/developers/generated/` holds one file for each list and `panel.xml`, the copy of the unit's `cfg/panel.xml`,
byte for byte. Never edit them; rerun the script. The names and the form of the files are the KLN 90B site's
(`kln90b/generator/README.md`, "Developer lists"). What is particular to this unit:

- **H events**: name and group. The group is the header of the `//` block above the event in `HEvents.ts`, without the
  note in parentheses. The internal events (`KLN89_Internal_*`) are left out. The names are borrowed, so a name does not
  say what the control is (`KLN90B_LeftLargeKnob_Left` is the OBS button); the constant does (`EVT_OBS`), and
  `readHEvents` of `lib/developerLists.mjs` returns it with each event. A `//` comment after a blank line is taken for
  the header of a group, so a new group name in the diff of `h-events.json` needs a look.
- **LVars**: listed under the default prefix (`L:KLN90B_Power`), which the key `LVarPrefix` changes.
- **SimVars read**: `source` is `interface` for a read through a port, `direct` for a plain `SimVar` call, and
  `receiver` for what only the model of the GPS receiver reads (`klncore/src/gps/`). A port the core knows under a
  second name (`airdata`, `heading`, `obs`) is listed as the port of the unit's `Interconnect` it stands for (`rs232In`,
  `obsResolver`). A SimVar named by a panel.xml key is an entry in angle brackets with `dynamic: true`; its default
  belongs to the key and is not listed as a SimVar of its own. A value type the code gives as a string (`"gallons"`) is
  listed as that string.
- **`gated`** means that the name is written through `Interconnect.gps()`. An `if` around a write is not read: a write
  behind `if (this.interconnect.writesGpsSimVars)` through another port is listed as not gated.
- **panel.xml keys**: `{path, kind, values, default, inSample}`, with `trueSimVar` for a `boolean-or-simvar`, and `min`,
  `max` and, when only whole numbers are taken, `whole: true` for a `number`. The kind `name` takes letters, digits and
  `_`. The order is that of the sample; a key the sample lacks follows the last key with the same parent, or stands at
  the end when no listed key has that parent. `inSample` is false for a key that only a comment of the sample shows. No
  key is left out by name.

### How the source is read

`lib/developerLists.mjs` alone says what the unit's files, classes and prefixes are. `lib/project.mjs` follows the
imports from the entry point (`KLN89B.tsx`) through the unit and the core, and only the files it reaches are scanned,
whole: core code the unit does not import adds no name. A file that is imported but whose code never runs in this unit
is not told apart: `PLANE ALT ABOVE GROUND` is listed (`receiver`), although only a failure the unit does not have reads
it. An identifier in a name is looked up among the constants of the module, so a local variable with the name of such a
constant is listed with the constant's value.

A function that reads or writes the name it is given (`UNIT.sites.nameFunctions`) counts at each of its calls as what it
does with its first two parameters, the name and the value type: `seedRuntimeOverride` reads and writes every LVar it is
called with.

The lists hold what the unit's own code names, not what classes of the SDK read for it. An SDK class that reaches
SimVars, itself or through others it names, stops the script unless `UNIT.sites.sdk.known` lists it with the reason why
no list lacks a name for it.

Some methods are not evaluated: the getters of the parser and of the reader of `panel.xml`, and `Interconnect.gps()`.
The lists say what they do, and `UNIT` holds a hash of the code of each, without comments and white space. When one
changes, the script stops and names the new hash. Read the method, correct the extraction if needed, and only then enter
the hash.

### What the extraction stops at

A generator fails rather than drops. The header comment of each module lists the forms it knows; anything else stops
with the file and line. Besides an unknown declaration, name, type or getter these are: a use of `SimVar` or `Coherent`
other than the known calls, an SDK class that reaches SimVars and is not known, a read or write whose port or name
reached the call in a form the extraction does not follow (but not a read through a field with no type of its own whose
value type is a variable), a comment in `HEvents.ts` that would head a group with no blank line above it, an LVar never
read nor written, an `"L:..."`, `"K:..."` or event string anywhere else, a file other than the parser that looks into
`panel.xml`, a dependency check on a key no getter reads, a key of the sample the parser does not read, also in a
comment, a value put in place of what a getter returns (`reader.getString(...) || OTHER`), and a changed method whose
hash is held (above). After a stop, extend the module and its test, or ask the maintainer whether the new form is
wanted.

`test/developerLists.test.ts` runs the extraction on the pinned submodule, holds it to the committed files and compares
it with a plain text search of the source. It fails after a pin move until `npm run developer-lists` has run.

### The checks of the developer pages

`npm run check-developer-names` holds the aircraft developer pages to the generated lists; `npm run build` runs it first
(`prebuild`). The checks are the KLN 90B's, in `shared/generator/developer/`; `kln90b/generator/README.md` describes
them: the name check, the key sections of `panel-xml.mdx`, the LVar sections of `variables.mdx` and the H event sections
of `controls.mdx`. A page that does not exist yet is skipped with a note. `lib/developerPages.mjs` runs them for this
site, with what differs:

- **The names.** The unit answers to the names of the KLN 90B, so its prefix is `KLN90B_`. The check also looks at names
  that start with `KLN89_` or `KLN89B_` (`L:KLN89_Power`, `KLN89_MSG_Push`), which are errors as long as no generated
  list has them. When the unit gets names of its own, `PREFIX` in `lib/unitNames.mjs` is the one value of the check that
  changes; the old prefix is then one of the others by itself. The check stops when the generated names do not start
  with `PREFIX`. A prefix with nothing behind it (`L:KLN89_`, as a value of `LVarPrefix`) passes.
- **`differences.mdx`** compares the two units, so its known names are those of both units' generated lists. Every other
  page and the annotations are held to the KLN 89's lists alone.
- **Keys only the KLN 90B has.** A word in code formatting (in the annotations any word) that is the path or the last
  element of such a key (`VFROnly`, `RmiInstalled`) is refused on every page but `differences.mdx`, unless it is also an
  element of a key of the KLN 89 or on the allow list. In plain prose, and in a code block that is not XML, it passes.
- **SimVars and K events are not checked**, as on the KLN 90B: `K:VOR1_SET`, which only the KLN 90B writes, passes on
  every page.
- **Two more kinds of panel.xml key** have a fixed Values line, `number` (with or without "whole") and `name`:

      **Values:** a number from `0` to `33`<br />
      **Values:** a whole number from `0` to `99`<br />
      **Values:** letters, digits and `_`<br />

`src/data/developers/name-allowlist.json` lists names the pages may use that the code does not have, each with a
`reason`.

### The components of the developer pages

`DeveloperNames`, `DeveloperList`, `PanelXml` and `ChapterContents` are used as in the KLN 90B site (its README). All
but `PanelXml` render through components of the same name in `shared/site/components/`; the files here hand in this
site's lists. `PARTLY_GATED` in `src/lib/developerNames.ts` decides the SimVars written through a gated and an ungated
port; `NEVER_READ` there names the SimVars that the generated list has and the unit never reads, which the page leaves out. Its reasons are read again after a pin move.

`UnitDifferences` shows the names only one of the two units has, for the page "Differences from the KLN 90B":
`<UnitDifferences list="lvars" only="kln89" />`. `list` is `hEvents`, `lvars`, `simVarsWritten`, `kEvents`,
`simVarsRead` or `panelKeys`; `only` is `kln89` or `kln90b`. The logic is `src/lib/unitDifferences.ts`.

- The names are computed from the generated files of both sites, in the order of the unit that has them. These files are
  the only ones this site reads from `kln90b/`.
- An H event, an LVar and a panel.xml key link their section on the site of the unit that has them, so those pages must
  exist before a page uses the component.
- `simVarsRead` lists what one unit reads through a port or directly and the other does not read at all. What only the
  receiver model reads is left out. A SimVar that both read, each in its own way, is no difference: an aircraft that
  sets it serves both. SimVars and K events are compared without regard to case, as the simulator does.
- An empty result stops the build, because the heading over the list would stand over nothing: remove both.
- Names are compared as they are written. Once the unit has a prefix of its own, every H event and LVar differs, and the
  comparison has to be changed with the page.

**Adding a page to the chapter.** Create `src/content/docs/developers/<slug>.mdx` and add
`{ label: '...', slug: 'developers/<slug>' }` to the group "Aircraft developers" in `astro.config.mjs`, in the order of
the section's index. While the group is empty, `ChapterContents` finds its folder from the overview page and shows no
list.

## The drift check

`docs/derivation.json` records each file of this site that was made from files of the KLN 90B site, and the state of
both sides at which they were last reconciled (`docs/kln89-house-rules.md`, section 3, says when to reconcile and how).
`npm run drift` checks the record. The logic is `drift.mjs` and `lib/drift.mjs`, tests in `test/drift.test.ts`; the
script takes the record as its first argument and names no unit.

### Commands

Run them from `kln89/`. Paths of files may be relative to the folder you are in or to the repository root.

- `npm run drift` lists every recorded pair in which a side changed since it was recorded, names the side, and shows the
  changes of each changed side since then: word by word, `[-removed-]{+added+}`, in colors in a terminal (or with
  `--color`). White space that changed (an indent, a blank line, lines joined or split) is also shown as lines. It says
  when nothing drifted. Files that have the same path in both sites and no entry are listed last, as "Not recorded".
- `npm run drift -- --list` is the same without the changes.
- `npm run -s drift -- compare <file>` shows how a recorded file differs from each of its sources as they are now:
  `[-only in the source-]{+only in the file+}`. For a long page in color:
  `npm run -s drift -- compare <file> --color | less -R`.
- `npm run drift -- record <file> <source> [--part "..."] [<source> [--part "..."]]` writes the entry of a file with the
  present states. `--part` says which part of the source before it the file took. The sources named replace those of an
  existing entry; a source named again without `--part` keeps its part, and `--part=` removes it. The file must be below
  `site`, a source below `sourceSite`.
- `npm run drift -- record <file>` renews an entry after a reconciliation; sources and parts stay. Recording accepts
  every change since the last record, so it names each side that had changed, with the `git diff` that shows it, and
  each dropped source with its part. Read the check first.
- `npm run drift -- move <old path> <new path>` follows a rename: it changes the path wherever the record has it and
  keeps states and parts, so that the next check shows what changed with the rename. Use it instead of recording anew.

The exit code is 0 when the check ran, whatever it found, and 1 when it could not run right: a malformed record, a file
of the record that is not there (also one renamed only in letter case), or a recorded content that git does not have.
For a missing file and a lost content the output says what to do, and the other pairs are still listed. There is no
command to delete an entry: delete it in the file.

### The record

A state is the git blob id of the working file as git would store it, so line endings do not count, and a record made
before a commit still holds after it and after a merge. `record` stores those blobs in the repository's object store,
which is the only thing the script changes besides the record. Record after the last edit, then commit the files and the
record together: a content that was never committed is missing in another clone and is lost when git cleans up, and its
changes can then not be shown.

`config` names the two site folders (`site`, `sourceSite`) and, in `pairable`, the paths below them at which the same
path in both sites is likely a pair (`*` stands for part of a name, `**/` for any folders). A file at such a path that
was not made from the other stays listed as "Not recorded"; the config has no way to except it. An entry is
`{"file", "state", "sources": [{"file", "state", "part"?}]}`, with paths from the repository root. Entries are sorted by
file, so that two branches merge; a file with two entries after a merge is reported as malformed.

## Moving the pin

1. Check out the new commit inside `vendor/kln89` (it must exist on GitHub, on the branch `kln89`).
2. Commit the changed pointer in this repository.
3. Run `npm ci --prefix vendor/kln89`.
   Copy `harness-lgpl/builders.ts` again from the new commit if the original changed, as `harness-lgpl/README.md` says.
4. Run `npm run fonts` and commit the fonts if they changed.
5. Run `npm run screens:test`, then `npm run screens` without filters, which also writes the new commit to
   `screens/kln89-commit.txt`, and review the diff: a screen file changes only when the screen itself changed, so it
   shows which screens and which field explanations need a look. On a screen that no page describes yet, a new or changed
   field gets placeholder text.
6. Run `npm run developer-lists`. A stop, or a changed generated file, says which pages of the developer section to look at.
7. Run `npm run drift` and reconcile the pairs the move touched.

The `update-pin` skill has the whole procedure, the text work included.

A pin move touches this site only. A shared test that fails after it is fixed in `shared/`, and both sites' tests are
run afterward.
