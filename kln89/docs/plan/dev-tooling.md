# Package dev-tooling (D1)

No page. The package builds what `docs/developer-style-guide.md`, section 4, requires before a page of the section is
written, the empty chapter the pages go into, and the drift check of the house rules (section 3). It is the
counterpart of the KLN 90B's `kln90b/docs/plan/dev-tooling.md`, which says what each piece is for; read that file
first. How each piece is used goes into `kln89/generator/README.md`.

This is a package of code, not of text: the coordinator works it with implementers and reviewers of code, with
tests first, and no writer.

## What to build

- **The generated lists of the KLN 89** (`npm run developer-lists` in `kln89/`, writing
  `kln89/src/data/developers/generated/`): the H events, the LVars, the SimVars and K events written, the SimVars
  read, the panel.xml keys, and the byte copy of `vendor/kln89/kln89/cfg/panel.xml` of the submodule.
- **The annotations** (`kln89/src/data/developers/annotations.json`), checked against the lists both ways. Each
  entry starts as the KLN 90B's entry of the same name and is checked in the KLN 89's code; it is recorded in the
  derivation record like a page.
- **The name check** as the `prebuild` step of `kln89/`. While the unit borrows its names, the names it checks are
  `L:KLN90B_…` and `H:KLN90B_…` against the KLN 89's lists; the prefix is an argument, so that the change to the
  unit's own names is a change of one value.
- **The components** `DeveloperList`, `DeveloperNames` and `PanelXml` for `kln89/`.
- **The chapter:** the sidebar group "Aircraft developers", empty, and the hidden overview `developers/index.mdx`
  with the caution box of the house rules, section 7. `ChapterContents` is needed for it; it moves to `shared/`.
- **The comparison lists for "Differences from the KLN 90B":** computed from the generated lists of both sites, the
  names only one unit has, per kind. The site of the KLN 89 reads the KLN 90B site's generated files for this and
  for nothing else.
- **The drift check** (`npm run drift` in `kln89/`) and `kln89/docs/derivation.json` (house rules, section 3, "The
  derivation record"): list the pairs that changed on either side, compare a file with its sources, record a pair.
  The state of a file is its git blob, so that a record needs no second commit and survives a merge. An entry may
  say which part of a source the file took. The script names no unit and takes the record's path as its argument,
  but it stays in `kln89/generator/` while only this site runs it (`shared/README.md`).
- **The update-pin skill:** its table and its section 3 get the KLN 89's own steps, now that the site has more than
  a placeholder: `npm run developer-lists`, the look at the developer pages with "Differences from the KLN 90B"
  among them, `npm run drift`, the search for `kln90b@` beside `kln90b#` in the bug comments, and the marks of pin
  differences (house rules, "Two pins"). A pin move of the KLN 90B gets the drift check and the look at the
  KLN 89's Differences page too. The skill's paragraph on the one thing a pin move changes in the other site is
  already there.

## What the survey found (2026-12-18; pointers to check)

The extraction of the KLN 90B site (`kln90b/generator/lib/`) does not run on the KLN 89's sources as it is. It stops
on these forms, each of which the package gives its own test:

- `vendor/kln89/kln89/src/LVars.ts` declares no constant per name. A function returns the names, each built from the prefix of
  `panel.xml`; code names an LVar as a member of that object (`this.lvars.X`).
- The reads of the aircraft's inputs are in `vendor/kln89/klncore/src/inputs/` and go through ports the unit passes in; the scan
  must cover `vendor/kln89/klncore/src` and resolve those ports. The receiver's reads are in `vendor/kln89/klncore/src/gps/`.
- `vendor/kln89/kln89/src/settings/KLN89BPlaneSettings.ts` reads its keys through a reader object and through helpers of its own
  for numbers, names and the full fuel quantity; choice lists use enums imported from the core.
- `vendor/kln89/kln89/src/HEvents.ts` opens with a block comment and has group headers with punctuation; its internal events have
  the prefix `KLN89_Internal_`.
- Single sites: a K event chosen by a condition (`vendor/kln89/kln89/src/data/NavOutputs.ts`), a value type given as a string
  (`vendor/kln89/kln89/src/KLN89BCore.ts`), a SimVar named by a key (`vendor/kln89/kln89/src/data/BusMonitor.ts`), the power LVar passed as an
  option (`vendor/kln89/klncore/src/PowerSupply.ts`).
- No key is left out by name: the list of undocumented keys of the KLN 90B does not apply.

## Decisions for the session

- **Where the code goes** follows `shared/README.md`: a module that both sites use unchanged moves to `shared/` now
  (the survey names the reader of the sample's paths, the annotation check, the check of the key sections, the table
  component and its library). The extraction itself is written in `kln89/generator/lib/`, as a copy that is changed,
  and without a unit's name inside its modules where that is cheap.
- **The KLN 90B's tooling is not touched.** The KLN 90B on the KLN 89's branch declares its LVars and reads its keys
  in the same new forms, so the KLN 90B site's extraction will stop at its next pin move. That move then takes the
  KLN 89's extraction over into `shared/`. This is noted in `kln90b/docs/manual-plan.md`, "From the KLN 89
  sessions", by this package.
- After a change to `shared/`, both sites' checks run (`shared/README.md`).

## Notes for the page packages

- Every page package adds its page to the sidebar group in `kln89/astro.config.mjs`, in the order of the index.
- `kln89/package.json` has no `prebuild` step yet.
- The site has no page links yet (package site). A developer page writes a page name of the unit in plain text; it
  links by itself once the page links and the chapter of the page exist.
- The External hardware page of the pilot's manual (package help-quickstart) needs the download files written from
  the KLN 89's events; the H event extraction of this package is the module for it.
