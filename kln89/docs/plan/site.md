# Package site (1)

No page. The package built what the pilot's manual needs of the site before its first page. Written 2026-12-27. How each piece
is used is in `README.md` ("Page links") and `kln89/generator/README.md`; this file records what was built and decided. What
every later package has to know is in the index, "Site and generator notes".

## What was built

- **The chapters** in the sidebar, as the KLN 90B's, each with its hidden overview page, and their list on the home page. A chapter
  without a page stands in the sidebar with nothing under it.
- **The page tree**, `kln89/src/data/pageTree.ts`, held against the unit in every kind of installation by
  `kln89/generator/test/pageTree.capture.test.ts`. ALT is in `offKnobTree`, as the KLN 90B's FLR.
- **The page links.** The plugin of the KLN 90B site moved to `shared/site/lib/pageLinks.ts`; each site gives it its page types. The
  built KLN 90B site is the same as before.
- **The glossary page** over `kln89/src/data/glossary.ts`, which is empty.
- **The generator** needed one change: a screen without fields needs no `fields.mdx`.
- **The hello screens are gone.** The drawing on the home page shows `pages/nav/home-nav-1`; the tests of the site's library have two
  generated screens of their own in `kln89/src/lib/fixtures/`.

## What was staged and removed

One screen of each form, generated and looked at on a page: the cursor on a field, an open identifier entry with the flashing
enter prompt, an ALT page, the menu of NRST, the message page over the whole display, the map with airports and VORs, the map with
its menu, a page of a fuel computer by `boot.panelXml`, a unit without a position built from its own objects, and the excerpt
by rows.

## Decisions

- `DirectToKey` and `ChapterContents` were there already (dev-lists, dev-tooling).
- The home page, the overview pages, the glossary page and the glossary were made from the KLN 90B's and are recorded.
