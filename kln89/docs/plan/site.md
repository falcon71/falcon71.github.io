# Package site (1)

No page. What the pilot's manual needs of the site before its first page is written, so that the package controls
starts with a writer and not with a build that fails. A package of code, worked like dev-tooling. The KLN 90B site
is the model for every piece; `shared/README.md` says what moves to `shared/` (what both sites use unchanged) and
what is copied and changed.

## What to build

- **The chapters** of the sidebar in `kln89/astro.config.mjs`, as the KLN 90B's, with the hidden overview page of
  each and the list of the chapters on the home page (style guide, section 17). The group of the developer section
  stays after Help.
- **The page tree** as data, `kln89/src/data/pageTree.ts`, from `vendor/kln89/kln89/src/pages/PageTrees.ts` of the submodule: one
  row of page types, the pages of each, the pages that depend on the installation, and the pages no knob reaches
  (ALT), as the KLN 90B's `offKnobTree` holds FLR.
- **The page links** (README, "Page links"): the plugin of the KLN 90B site with the KLN 89's tree and base path.
  The page names of the KLN 89 differ (USR, ALT; no left and right).
- **The components** a page uses and `kln89/` lacks: the button with the Direct To symbol, `ChapterContents` (in
  `shared/` since dev-tooling), the glossary page over `kln89/src/data/glossary.ts`, the folder for drawings.
- **The generator**, against what the pages will ask of it (style guide, section 13; `kln89/generator/README.md`):
  half of nothing exists on this display, so the excerpt by rows and the full screen are the two forms; a screen of
  a page that uses the whole display; the map with its fields; a screen with the cursor on a field and with a
  flashing field; a state that the steps cannot reach, built from the unit's own objects. Stage one screen of each
  form as a test of the generator and remove it.
- **The hello screens** (`kln89/screens/hello/`) and their Lorem Ipsum go when the first real screen exists.

## Not in this package

The knob demo of the Quickstart (package help-quickstart). The download buttons (package installation).

## Notes

- Check the README's sections "Writing a screen" and "Page links" for the KLN 89 and correct them where the site now
  differs.
- `npm run drift` lists the home page and the glossary as "Not recorded": both are older than the drift check. This package
  decides for each whether it was made from the KLN 90B's, and records it (house rules, section 3).
