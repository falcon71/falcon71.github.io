# shared

Code that both manual sites use: the KLN 90B site in `kln90b/` and the KLN 89 site in `kln89/`. Each site keeps its
own Astro project, lockfile, generator and submodule, and imports what lies here by path.

- `site/` holds the parts of a site that know neither the unit nor its display: the theme without its colors, the help
  window (popover), `Callout`, `Field`, `SiteTitle`, `DirectToKey`, the frame of the footer, the hero of the home page around a site's
  drawing of its unit (`HomeHero`), the script and style of the tooltip
  of `Term`, the script that wires the fields of a `KlnScreen` to the help window (`scripts/screenFields.ts`), the
  excerpt of a screen's field explanations (`lib/fieldDocs.ts`, rendered by `components/FieldDocs.astro`) and the
  ids of the generated screens (`lib/screenIds.ts`), the table and the plain lists of names of the aircraft developer
  pages (`DeveloperList` and `DeveloperNames` in `components/`, `lib/developerTable.ts`, `lib/developerNames.ts`), which take a
  site's generated lists as props, the table of contents of a chapter (`ChapterContents`), the plugin that links the page names
  in the text (`lib/pageLinks.ts`, given the page types of the unit and the slugger of the site), the check that every page is in
  the sidebar (`lib/sidebarCheck.ts`, the `routeMiddleware` of both Astro configs), and what the knob demos have in common: the
  state of the knobs (`lib/knobDemo.ts`), the script (`scripts/knobDemo.ts`), the clickable halves of the knobs and the page
  tree (`KnobHalves` and `KnobTree`), around which a site draws its own faceplate. A site imports them through the alias `@shared/…`, which its
  `tsconfig.json` maps to `../shared/site/…`; its Astro config lists the theme and the `SiteTitle` override by
  relative path and lets Vite serve files from the folder above the site. `site/lib/explanations.ts` is the check of
  a screen's explanations against its fields, which the site and the generator both run; both import it by relative
  path.
- `generator/` holds the parts of a generator that know neither the unit nor its display: the submodule checks
  (`vendorCheck.mjs`, given the submodule's path), the commit manifest (`screensManifest.mjs`, given its file and the
  name of the submodule in its texts), the runner that a site's `generator/run.mjs` calls (`run.mjs`), the screen id
  (`screenId.ts`), the bookkeeping of the elements of a map (`mapFrame.ts`), the SVG of a map (`mapSvg.ts`)
  and the two files of a unit's H events for hardware panels (`hardwareFiles.mjs`). `developer/` holds the parts of the developer lists that do not read
  the unit's code: the generated files (`listFiles.mjs`, given their folder), the check of the annotations
  (`annotations.mjs`), the elements of a panel.xml (`xmlPaths.mjs`), and the checks of the developer pages
  (`panelKeySections.mjs`, `developerSections.mjs`, `nameCheck.mjs`, the last two given the prefix of the unit's names).
- `navdata/` holds the navdata extracts the screens of both manuals boot with, the scripts that extract them from the
  FAA's data, and `extract.ts`, which loads the newest extract; its README says how an extract is made. Each
  generator binds an extract to the facility builders of its own harness.
- `wmm/` holds NOAA's World Magnetic Model and `wmm.ts`, which evaluates it; both generators give the screens their
  magnetic variation from it. Its README says where the data comes from.

## The rules

- Shared code imports nothing from `kln90b/`, `kln89/` or `vendor/`.
- It names no unit and knows no size of a screen. What differs between the units comes in as an argument: a site's
  colors are its own `src/styles/colors.css`, its glossary stays in its `Term.astro`, the text of its license line
  in its `Footer.astro`, and the drawing of its unit in its `Hero.astro`.
- Code moves here when both sites use it, not in advance.
- A copy in the second site, changed there, is a legitimate choice when two modules are only similar.

## Tests

The tests of shared code (`**/*.test.ts`) run as the Vitest project `shared` under both sites' `npm run screens:test`,
so the same code is tested with the Vitest of each submodule. `rule.test.ts` holds the first two rules as far as a
scan of the text can: no file imports from a site, a submodule or outside `shared/`, the tests included; code imports
only relative paths, `node:` modules, Starlight's components and `astro:` modules (a test also Vitest); and no code
names a unit, while the tests may use units as example values. Every file below `shared/` must be known code or known
data; a new kind of file fails the test until the test knows it. The rest is for review to hold: that the code knows no
size of a screen, and the last two rules.
