# Package dev-tooling (D1)

No page. The package built what `docs/developer-style-guide.md`, section 4, requires before a page of the section is
written, the empty chapter the pages go into, and the drift check of the house rules (section 3). Done 2026-12-26. How each
piece is used is in `kln89/generator/README.md` ("Developer lists", "The drift check"); this file records what was built and
decided, and the notes for the later packages.

## What was built

- **The generated lists**, `npm run developer-lists` in `kln89/`, writing `kln89/src/data/developers/generated/`: H events,
  LVars, SimVars and K events written, SimVars read, panel.xml keys, and the byte copy of the sample. The extraction is
  `kln89/generator/lib/`; only `developerLists.mjs` there knows the unit's files and names.
- **The annotations**, `kln89/src/data/developers/annotations.json`: each entry started as the KLN 90B's of the same name and was
  checked in the KLN 89's code. The review found entries that were wrong for both units; both files were corrected (a
  change for both).
- **The name check**, the `prebuild` step. The unit's prefix is the one value `PREFIX` of `generator/lib/unitNames.mjs`. A name with
  `KLN89_` or `KLN89B_`, and a key only the KLN 90B has, are refused; `differences.mdx` alone may name what either unit has.
- **The components** `DeveloperList`, `DeveloperNames`, `PanelXml`, `ChapterContents` and `UnitDifferences` (the names only one
  unit has, computed from the generated lists of both sites).
- **The chapter:** the sidebar group "Aircraft developers", empty, and the hidden overview with the caution box.
- **The drift check**, `npm run drift`, and `kln89/docs/derivation.json`.
- **The update-pin skill** has the KLN 89's steps, the marks of both manuals, the drift check and the look at "Differences from the
  KLN 90B" after a move of either pin.
- **Moved to `shared/`:** the checks of the developer pages, the annotation check and the reader of the sample's paths
  (`shared/generator/developer/`), the table and names libraries and the components around them (`shared/site/`).

## Decisions

- The KLN 90B's extraction was not touched. Its next pin brings the forms the KLN 89's already reads; that move takes this one
  over into `shared/` (`kln90b/docs/manual-plan.md`, "From the KLN 89 sessions").
- There is no mode for release tags, because the unit has no release. The version history that starts after version 1.0 will
  need one.
- The panel.xml keys stand in the order of the sample, not of the parser, because the page follows the list.
- `number` and `name` are kinds of a key that the KLN 90B does not have; their Values lines are fixed in the README.
- The lists hold what the unit's own code names. What a class of the SDK reads for the unit is not in them.
- `GPS OVERRIDDEN` counts as silenced by `Output.WriteGPSSimVars`, as on the KLN 90B.

## Notes for the page packages

- Every page package adds its page to the sidebar group in `kln89/astro.config.mjs`, in the order of the index, and records it
  (`npm run drift -- record <page> <source>`).
- The caution box is `:::caution`, as on the KLN 90B's developer pages.
- The site has no page links yet (package site). A developer page writes a page name of the unit in plain text; it
  links by itself once the page links and the chapter of the page exist.
- The overview leaves out the KLN 90B's sentence that links Contact; the package help-quickstart adds it.
- The External hardware page of the pilot's manual (package help-quickstart) needs the download files written from
  the KLN 89's events; `readHEvents` of `kln89/generator/lib/developerLists.mjs` is the module for it and gives each event with the
  constant that names its control.
