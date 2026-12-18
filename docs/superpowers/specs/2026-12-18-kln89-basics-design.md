# The basics of a KLN 89 manual beside the KLN 90B manual: design

Date: 2026-12-18. Status: approved by the maintainer on 2026-12-18 and implemented on the branch `kln89-basics`.

## Intent

The kln90b repository is becoming a monorepo that holds a second unit, the KLN 89B. Its work happens on the branch
`kln89`, which is not released. This repository gets a second manual site for it, so that the KLN 89 manual can be
planned and written against the `kln89` branch while the KLN 90B manual keeps following `main`.

The maintainer wants the tooling finished in this work, so that the next session can start planning the KLN 89 manual
right away. No manual text is written here: every text of the KLN 89 site is placeholder text.

## Goals

- A folder `kln89/` with a manual site of its own for the KLN 89, served at `/kln89/`.
- Two pins that move independently. Moving one changes no file of the other site and cannot break its build or its
  screens.
- Everything that is only about the KLN 90B lies under `kln90b/`.
- The screen tools work with the KLN 89: screens are generated from the simulated unit, their text fields and the
  elements of the NAV 4 map are explained fields, and the build holds the explanations to the fields.
- A hello world page that shows NAV 1 and NAV 4 as proof.
- The same site layout as the KLN 90B manual, in amber instead of green.
- The `update-pin` skill is told which unit's pin to move.

## Non-goals

- Planning or writing the KLN 89 manual. No outline, no chapters, no glossary content, no page tree.
- Adapting the style guides to the KLN 89. They stay at the root and keep their text; only paths that moved are
  corrected. What in them does not apply to the KLN 89 is found when its manual is planned.
- Tools the hello world does not need and the KLN 90B site built for its own content: hand-built screens, the knob
  demo and the faceplate, the drawings, the page links, the release download buttons, the developer lists and the
  hardware files. The KLN 89 gets each when its manual asks for it.
- Following the monorepo layout with the KLN 90B pin. The KLN 90B pin stays on `main` at its current commit. When
  `kln89` is merged into `main` one day, that pin move adapts the KLN 90B generator to the new paths.

## Anti-goals

- A link to the KLN 89 site from anywhere: the root page, the KLN 90B site, a sitemap that a crawler is pointed at.
- A change to either submodule, or anything that lets the kln90b project learn about this manual.
- A KLN 90B site that reads differently after this work. Its pages, screens and URLs stay exactly as they are.
- Shared code that knows a unit: a branch on the unit's name, an import from a submodule, a screen size.
- Text taken from a real manual, in the placeholder pages or anywhere else.

## What was found

**The `kln89` branch has another layout than `main`.** It holds the projects `kln89/`, `kln90b/` and `klncore/` as npm
workspaces with one `node_modules` in the repository root. The KLN 89's test harness is `kln89/test/harness/` over
`klncore/testing/`. Its boot (`bootUnit`, `poweredUnit`), its front panel and its screen reader have other signatures
than the KLN 90B harness at the current pin. Imports go through the alias `@klncore/`, and NAV 4's glyph table is
imported as text through the plugin `klncore/tools/glyphsAsText.mjs`; `kln89/vitest.config.mts` shows both.

**The display is another one.** It is a dot matrix of 161 by 40 dots with 23 cells by 4 text rows; a cell is 7 dot
columns by 9 dot rows, and a dot is higher than wide (5 by 6 pixels in the unit). The status column is the first 6
cells, the next cell is the divider, and the page area is the 16 cells right of it. There are no left and right pages.
The cursor is an underline, and its flash alternates with the underline alone; reverse video exists too. The page bar
lies below the text rows at a dot column that depends on the page type. NAV 4's map is a grid of 112 by 40 dots over
the page area, read as rows of `#` and `.`; the text of NAV 4 stands on a grid shifted 4 dot rows down
(`mapText()`, `mapMask()` of the screen reader). All of this is in `kln89/src/Screen.ts` and
`kln89/test/harness/render/`.

**The map is drawn through calls that can be recorded.** `Nav4Map.redraw` draws through `CoordinateMapDrawContext`
and `MapPixelContext` of the core, the same kind of calls the KLN 90B generator records today, into a `PixelGrid`
whose rows can be read at any time. Three things happen outside those calls: the SUA outlines (`plotAreaOutline`),
the boxes under the map's text, which are darkened after everything is drawn, and the label `ARC` of a DME arc, which
`drawFixedLabel` of the class `Nav4PixelContext` plots after the boxes. `Nav4Map.tsx` does not export that class.

**No font file is committed.** The unit's build writes four TrueType files (the glyphs, reverse video, underlined,
underline alone) from `kln89/font/matrix.glyphs` with `writeFonts` of `kln89/tools/font/font.mts`.

**In the KLN 90B site,** these parts know neither the unit nor the display: the theme apart from its colors, the
popover, `Callout`, `Field`, `SiteTitle`, the frame of the footer, the check of explanations against fields, the
screen id, the submodule checks, the commit manifest, the script that starts Vitest, the bookkeeping of map elements
and the SVG writer, and the navdata extract with its extraction scripts.

## Approaches

Three ways for the two sites to share code were considered.

1. **A shared folder at the root, imported by path.** Each site keeps its own `package.json`, lockfile and build.
   Shared code takes whatever differs as an argument. Cost: the shared files move out of the KLN 90B site now, and
   each site needs a resolve setting so that shared files find the site's packages.
2. **npm workspaces with a shared package.** The usual setup for several Astro sites. Cost: one lockfile couples the
   dependencies of the two sites, and the install, the CI and the commands of the KLN 90B site change. It does not
   help the generator, which runs under each submodule's own Vitest and imports by path, so there would be two ways
   of sharing.
3. **A copy, nothing shared.** The KLN 90B site is not touched. Cost: every later fix to the popover, the theme or
   the manifest check is made twice, and the copies drift.

**The maintainer picked 1** (2026-12-18). It shares exactly the part a pin move cannot break, with one mechanism for
site and generator, and keeps the installs apart.

## Design

### Layout of the repository

```
index.html             the site root, forwards to /kln90b/ as today
shared/site/           site code both manuals use
shared/generator/      generator code both manuals use
shared/navdata/        the navdata extracts and their extraction scripts
shared/wmm/            the magnetic model
kln90b/                the KLN 90B site, its generator, its screens, its docs
kln89/                 the KLN 89 site, its generator, its screens
vendor/kln90b          submodule, branch main, the current pin
vendor/kln89           submodule, branch kln89
docs/                  what is true for both manuals
```

Both submodules stay under `vendor/`, outside the Astro projects, so that no site build or type check walks a
submodule. `vendor/kln89` is a second submodule of the same repository:

```
[submodule "vendor/kln89"]
	path = vendor/kln89
	url = https://github.com/falcon71/kln90b.git
	branch = kln89
```

Its first pin is the newest commit of `origin/kln89` on the day it is added. Its dependencies are installed with
`npm ci --prefix vendor/kln89`, in the root of the checkout, because the branch is a workspace.

### What is shared and what is not

The rule, which `shared/README.md` states and a test holds:

- Shared code imports nothing from `kln90b/`, `kln89/` or `vendor/`.
- It names no unit and knows no size of a screen. What differs between the units comes in as an argument.
- Code moves to `shared/` when both sites use it, not in advance.
- A copy in the second site, changed there, is a legitimate choice when two modules are only similar.

**Shared:**

- `shared/site/`: the theme without its color values, the popover (script and styles), `Callout`, `Field`,
  `SiteTitle`, the footer's frame (the disclaimer and the place of the license line), the script and the style of the
  tooltip of `Term` (the component itself, with its glossary, is each site's), `explanations.ts`, the excerpt of a
  screen's field explanations (`fieldDocs`), the ids of the generated screens (`screenIds`) and the field script of
  `KlnScreen`.
- `shared/generator/`: the submodule checks (given the submodule's path), the commit manifest (given its file and the
  name it prints), the script that checks, plans and starts Vitest (given the site, the submodule, the config and the
  working directory), the screen id, the element bookkeeping of a map frame with its coverage check, and the SVG
  writer of a map.
- `shared/navdata/`: the extracts (`nasr-*.json`, `cifp-*.json`, `airspaces-*.json`, `regions.json`), the three
  extraction scripts, their fixtures and tests, and the README. The screens of both manuals stand in the same extract
  around Seattle.
- `shared/wmm/`: the magnetic model, from which both generators give the screens their magnetic variation.

**Per unit,** because it imports from the submodule or knows the display: the screen file format, the capture, the
field locators, the recorder of the map's drawing calls, `KlnScreen` with its styles and fonts, the binding of the
extract to the harness's facility builders (with the LGPL copy of the builders each unit needs), the Vitest config,
`api.ts`, the glossary, the colors, the home page, the sidebar and the text of the footer.

**KLN 90B only,** unchanged apart from import paths: the developer lists, the hardware files, the release buttons,
the knob demo and the faceplate, the drawings, the page links, `DirectToKey`, `ChapterContents`. (The magnetic model
was to move to `shared/` only if the KLN 89's boot needed the sim's variation; it did, and the model is shared.)

Pages of a site import a shared component through an alias, `@shared/…`, set in each site's `tsconfig.json`, so that
an import does not count folders upward. The existing KLN 90B pages that import `Callout`
get that import line changed; nothing else in them changes. Each site keeps a `Term.astro` and a `Footer.astro` of
its own, a few lines each, which hand its glossary and its license text to the shared part, so that `<Term>` and the
footer override keep their names.

A shared file that imports a package (`@astrojs/starlight`, `astro:content`) must resolve it in the site that is being
built, since `shared/` has no `node_modules`. Each site's config sets that up; the generator's Vitest config already
does the same for files outside the submodule (`resolveFromVendor`). The builder chooses the setting and proves it with
a build.

**The tests of shared code run under both toolchains.** Each site's `npm run screens:test` includes the tests in
`shared/`, so the same shared code is tested with the Vitest of `vendor/kln90b` and with that of `vendor/kln89`. That
is what "unlikely to break when the pins move independently" is held by.

### Moving the KLN 90B's own files

- `docs/manual-plan.md` and `docs/plan/` move to `kln90b/docs/`.
- The four dated designs and plans of the KLN 90B generator in `docs/superpowers/` move to
  `kln90b/docs/superpowers/`. They are dated records: their text is not updated, also where it names an old path.
- This design and its plan stay in `docs/superpowers/`, which is from now on the place for work on both sites.
- `docs/style-guide.md`, `docs/developer-style-guide.md` and `docs/coordinator-prompt.md` stay. Paths in them that
  moved are corrected; no other sentence changes.
- `CLAUDE.md`, `README.md`, `.gitattributes`, `.claude/launch.json`, `kln90b/generator/README.md` and the comments
  that name a moved path follow. `README.md` and `CLAUDE.md` describe the folder `kln89/`, its commands and that its
  site is published without a link while the unit is unreleased. They carry no link to its address.

### The KLN 89 site

An Astro and Starlight project like the KLN 90B's, with the same dependencies at the same versions on the day it is
created, its own lockfile, `base: '/kln89'`, and the title "KLN 89B Simulator Manual".

- **Look:** the same layout, fonts and components. The accent colors are amber; the builder picks the values for the
  dark and the light scheme so that links and focus rings meet WCAG AA contrast, as the green ones do. The screen's
  color and glow are taken from the unit's stylesheet (`KLN89B.scss`), as the KLN 90B site takes its phosphor green.
- **Not found by search engines:** every page carries `<meta name="robots" content="noindex">`. Nothing links to the
  site. When the KLN 89 is released, removing the tag and adding the link to `index.html` is a small change of its
  own.
- **The hello world page** is the only page, the home page. It says in one real sentence that the page is a
  placeholder for a unit that is not released, shows one `Callout` and one `Term` to prove the shared parts, and
  shows the two screens. Every other text is Lorem Ipsum, the field explanations included.
- **The footer** has the same disclaimer. Its license line names the KLN 89B and the fonts' license.

### The KLN 89 screen tools

The same contract as on the KLN 90B site, so that the style guide's section on screens reads the same for both:

- `kln89/screens/<id>/` holds `screen.ts` (the description), `fields.mdx` (the explanations) and the generated files.
  Packages and ids work as they do today.
- `npm run screens` in `kln89/` generates all screens and records the submodule's commit in
  `kln89/screens/kln89-commit.txt`; a run with a filter refuses while that file names another commit.
  `npm run screens:test` runs the generator's tests.
- A page shows a screen with `<KlnScreen screen="<id>" />`. Pointing at a field shows its explanation, a click pins
  it, and `#screen-<id>--<field>` links to it. The build fails on a screen that was never generated and on
  explanations that differ from the fields.
- `rows="1"` or `rows="1-2"` shows consecutive text rows of a screen without a map.

What is the KLN 89's own:

- **Boot.** A screen boots the unit powered, with a fix, at the place its description names, with the facilities,
  procedures and airspaces of the shared extract, and with the last position stored at the boot position. The
  defaults of a screen (start time, seed, what is switched off so that no message covers a screen) follow the KLN 90B
  generator's reasons; the builder reads which settings the KLN 89 has.
- **Steps** use the KLN 89 harness: its front panel, `ticks`, and its helpers for a flight plan, a Direct To and a
  moved aircraft. `kln89/generator/api.ts` re-exports what a description needs.
- **Capture.** The screen is read over one blink cycle and merged, so that a flashing cell is marked whatever the
  phase was. A capture holds the 4 text rows with the look of each cell (normal, reverse video, underlined, and
  whether it flashes), the dot column of the page bar or that there is none, and on a page with a map the rows of the
  shifted grid and the map.
- **Fields.** A text field is found by content, as today: a regex, optionally scoped to an area, or a place for free
  content. The areas are the status column, the page area, the whole row, and the shifted grid of the map. A regex
  that matches nothing or more than once fails. A field the cursor marks is widened to the whole cursor.
- **Map fields.** Every element the unit draws on NAV 4's map is a field. The recorder wraps the drawing calls of the
  core's two map contexts, the SUA outline and the label `ARC`; each outermost call is one element with a description
  (its kind and its points, named after the places of the extract) and the dots it lit. A dot that a later call or the
  boxes under the map's text darken is taken from its element. Generation fails on an element no field claims, on an
  element two fields claim, and when the elements do not account for exactly the lit dots of the map. The map is
  written as `map.svg`, one group per element. The hello world shows neither an SUA outline nor `ARC`, so a capture
  test of the generator stages each (an airspace of the extract with the SUA layer on, and a DME arc of an approach
  of the extract) and holds that its dots belong to an element. The tooling is meant to be finished here, and a
  later NAV 4 screen on an arc must not be the first to find out.
- **A pending message** fails generation unless the screen says it is meant to show one, as on the KLN 90B. The
  builder reads how the KLN 89 shows a pending message.
- **The screen file** is the KLN 89's own format and module. Its parser and serializer reject what the display cannot
  show, as the KLN 90B's do.
- **`KlnScreen`.** The display is drawn as text in the unit's four fonts on the dot grid, scaled with the page as the
  KLN 90B screen is, with the dots at the unit's proportion. The page bar is drawn at its dot column, and the names of
  the page types stand below the display in a row, as on the unit's bezel, because the bar means nothing without them
  (the names are `PAGE_TYPES` of `kln89/src/Screen.ts`). The map is the SVG, dot on dot with the text. A flashing cell
  is marked as on the KLN 90B site and never animated.
- **Fonts.** `npm run fonts` in `kln89/` calls the unit's `writeFonts` at the pin and writes the four files to
  `kln89/src/assets/fonts/`. They are committed with the LGPL texts beside them, as `kln90b.ttf` is. A changed file
  after a pin move means the glyphs changed.
- **The builders copy.** If the KLN 89 needs the additions the KLN 90B generator made to the harness's facility
  builders (runway designations, frequencies, the airport of a terminal NDB), `kln89/generator/harness-lgpl/` holds a
  copy of `klncore/testing/navdata/builders.ts` of its pin with those additions, its README and the license texts.

### The hello world screens

Two screens in `kln89/screens/`, both from one shared state in `kln89/screens/shared/`: the aircraft on a flight plan
between two airports of the extract, moving, so that NAV 1 shows a course, a distance and a time, and NAV 4 shows the
route, its waypoints with labels, and the aircraft. Each has every field located and explained with placeholder text.
The NAV 4 screen has text fields on the shifted grid and map fields, at least one with `many`.

### Publishing

`.github/workflows/pages.yml` builds both sites, each with `npm ci` and `npm run build` in its folder, and assembles
`_site/` with `index.html`, `kln90b/` and `kln89/`. Neither build needs a submodule. `index.html` is unchanged.

### The `update-pin` skill

One skill for both pins. Its argument is the unit, `kln90b` or `kln89`. Without one it asks which, and does nothing
before the answer. Its description names both pins.

The procedure is written once, with a table of what differs:

| | KLN 90B | KLN 89 |
| --- | --- | --- |
| Submodule | `vendor/kln90b` | `vendor/kln89` |
| Site | `kln90b/` | `kln89/` |
| Target | newest commit of `origin/main` | newest commit of `origin/kln89` |
| Tags | `kln90b_v…` | none yet |
| Builders to compare | `test/harness/navdata/builders.ts` | `klncore/testing/navdata/builders.ts` |
| Own steps | hardware files, developer lists, STA 3, the footer's version | `npm run fonts` |
| Text work | as today | none while the site is a placeholder; a new or changed field gets placeholder text |

It says that a pin move touches one site only, and that a failing shared test after a pin move is fixed in `shared/`
with both sites' tests run afterward.

## Constraints

- Never change `vendor/kln90b` or `vendor/kln89`. Never push.
- The work happens on the branch `kln89-basics` and merges into `main` only after the maintainer approves.
- The roles of the style guide: nobody in this work writes manual text, so nobody is a writer. Placeholder text is
  Lorem Ipsum, never a paraphrase of a manual. kln90b's `docs/` on the `kln89` branch cite the real manuals; nothing
  of them is copied here, and no page number of a manual enters this repository.
- American English. No counts in prose for things that grow.
- Node 22.18 or newer for the KLN 89 generator, which the `kln89` branch requires.

## How it is known to work

**The KLN 90B site did not change.** Before the first move, build the site and keep the output. Afterward:

- `npm run screens` without filters leaves `git status` clean.
- `npm run screens:test` passes, and the generator's type check passes.
- `npm run build` passes without a new warning, and the built pages are the same as before. The comparison ignores
  the hashed names of asset files and the ids Astro gives scoped styles (`data-astro-cid-…`, which follow the path of
  a component and so change for one that moved to `shared/`). Both builds are made under the same network
  conditions, because the home page reads the releases from the GitHub API.

**The KLN 89 site works.**

- `npm run screens` in `kln89/` generates both screens and writes the manifest; a second run leaves `git status`
  clean.
- The generator's tests pass. New code is written test first, and the tests of the capture, the locators, the map
  recorder and the screen file are verified by mutation in review (the maintainer's CLAUDE.md).
- `npm run build` in `kln89/` passes. In the preview the hello world page shows both screens in amber, a field's
  explanation opens on pointing, on a text field and on a map element, in the dark and the light scheme and at phone
  width.
- The built pages carry `noindex`, and no file of the built KLN 90B site or `index.html` names `/kln89/`.

**The pins are independent.** With `vendor/kln89` checked out at another commit, the KLN 90B's `npm run screens`,
tests and build run as before, and the other way around.

## Left to the builder

- The file names inside `shared/` and how the shared footer and tooltip take their per-site parts.
- The resolve setting for shared files, and whether the KLN 90B's `navdata.ts` is split into a shared part without
  harness imports and a binding per unit, or copied for the KLN 89.
- The KLN 89's screen file format, the names of its areas, and the wording of its map descriptions.
- How the recorder finds the end of a map frame and wraps the SUA outline.
- The working directory the KLN 89's Vitest needs, and the settings a KLN 89 screen starts with.
- The amber values, the two airports of the hello world and the range of its map.
- The order of the work. The KLN 90B's moves come first and are verified before the KLN 89 site is built on the
  shared parts.

## Calls made in this design, for the maintainer to check

- The KLN 89 site is published at `/kln89/`, unlinked and `noindex`, rather than not published at all.
- The site is titled "KLN 89B Simulator Manual"; the folder and the URL are `kln89`.
- Both submodules stay under `vendor/`.
- The navdata extract is shared; both manuals' screens stand around Seattle.
- The names of the page types are shown under the KLN 89 display.
- `rows` excerpts are in; hand-built screens, page links and the other tools under Non-goals are not.
- The map recorder also covers the SUA outline and the label `ARC`, each held by a test, though the hello world
  shows neither.
- The README and `CLAUDE.md` describe the folder `kln89/` but do not link the published address.
- "The KLN 90B site did not change" is judged on the built pages with asset hashes and scoped-style ids ignored.
- This design stays in the root `docs/superpowers/`; the KLN 90B's dated designs move and keep their text.
