# Screen generator

Generates the example screens of the KLN 89B manual from the simulated unit. The source is the git submodule
`vendor/kln89`, the `kln89` branch of the kln90b repository, pinned to a commit. That branch is an npm workspace of
the projects `kln89/`, `kln90b/` and `klncore/`; the KLN 89's test harness (`vendor/kln89/kln89/test/harness/`, over
`vendor/kln89/klncore/testing/`) boots the unit headless under Vitest. The design is
`docs/superpowers/specs/2026-12-18-kln89-basics-design.md`.

What this generator shares with the KLN 90B's lies in `shared/generator/`, `shared/navdata/`, `shared/wmm/` and
`shared/site/lib/explanations.ts` (`shared/README.md`); the rest is the KLN 89's own, because it imports from the
submodule or knows the display.

## Setup

Needs Node.js 22.18 or newer. From the repository root:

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
  commit in `screens/kln89-commit.txt`. Extra arguments are Vitest filters, for example `npm run screens -- screens/hello/nav-1`
  for one screen or `npm run screens -- screens/hello` for a package; such a run refuses to start while
  `screens/kln89-commit.txt` is missing or names another commit than the submodule's, because the screens it does not
  generate would stay at the old one. Run `npm run screens` without filters then.
- `npm run screens:test` runs the generator's own tests (projects `unit` and `capture`) and the tests of `shared/`
  (project `shared`). Neither the manifest nor its check concerns them.
- `npm run fonts` writes the display's fonts (see "Fonts" below).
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
holds no other screen. See `screens/hello/nav-1/` and `screens/hello/nav-4/`, which share their state through
`screens/shared/kpdx-ksea.ts`.

- `boot.position`: `place('KSEA')` is an airport, VOR, NDB or fix of the FAA extract by the ident the unit shows;
  `pointFrom(place, bearingTrue, nm)`, `courseDeg(from, to)` and `distanceNm(from, to)` place the aircraft relative to
  it.
- `boot.storage`: what an earlier session stored. `savedFlightplan(0, [facility('KPDX'), facility('KSEA')])` stores
  flight plans, which is how the unit starts on a route (`facility(ident)` is the extract's facility of an ident).
  `setting('nav4Range')` is the key of a user setting (`{[setting('nav4Range')]: 100}`).
- `boot.start`, `boot.seed` and `boot.panelXml` change the defaults (below).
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
presses MSG until the page is back and waits two seconds, so that the unit reads the indicator. The flight plan of the
hello world raises that message (`screens/shared/kpdx-ksea.ts`). A screen that is meant to show the prompt sets
`keepMessages: true`, which only turns that check off; the screen's steps stage a real pending message.

### Other pages

The hello world shows NAV 1 and NAV 4; a screen of another page gets there with the steps. `api.ts` re-exports what
that takes from the harness: `showPage(u, 'APT', 1)` turns the knobs to a page, `showNearest(u, 'APT')` shows the
nearest airport on its page 1, and `ADJUST_COURSE_DELAY` is how long the unit waits before it asks for the course of
the indicator.

- A full-screen page, such as the message page or the start-up pages, has no status column, divider or page area. A
  regex without an area searches only those, so its fields need `area: 'F'`; the error of a regex that matches
  nothing says so when the screen has no divider.
- The unit boots with the engine running, at NAV 1. The start-up pages are reached by a power cycle in the steps: the
  knob twice (`u.panel.power()`), then `u.advance(ms)`; `START_UP_MS` after the power-on the start-up has run out and
  the Self Test page shows. A capture during the start-up animation fails (see "The display and the capture").
- The hello world's screens are also the fixtures of the site library's tests (`src/lib/screenHtml.test.ts`,
  `src/lib/screens.test.ts`), and `hello/nav-1` is the screen in the drawing of the unit on the home page
  (`src/components/Hero.astro`): when they go, those tests need fixtures of their own and the drawing another screen.

## Fonts

The site draws the display as text in the unit's four fonts: the glyphs, reverse video, underlined, and the underline
alone. `npm run fonts` in `kln89/` checks the submodule as `npm run screens` does, calls the unit's `writeFonts` at the
pin and writes the four files to `src/assets/fonts/`. They are committed with the LGPL texts beside them. A changed
file after a pin move means the glyphs changed. `test/fonts.test.ts` compares the committed files with what the font
tool of the pin makes, so `npm run screens:test` fails after a pin move that changed the glyphs until the fonts are
written again.

## Moving the pin

1. Check out the new commit inside `vendor/kln89` (it must exist on GitHub, on the branch `kln89`).
2. Commit the changed pointer in this repository.
3. Run `npm ci --prefix vendor/kln89`.
   Copy `harness-lgpl/builders.ts` again from the new commit if the original changed, as `harness-lgpl/README.md` says.
4. Run `npm run fonts` and commit the fonts if they changed.
5. Run `npm run screens:test`, then `npm run screens` without filters, which also writes the new commit to
   `screens/kln89-commit.txt`, and review the diff: a screen file changes only when the screen itself changed, so it
   shows which screens and which field explanations need a look. While the site is a placeholder, a new or changed
   field gets placeholder text.

A pin move touches this site only. A shared test that fails after it is fixed in `shared/`, and both sites' tests are
run afterward.
