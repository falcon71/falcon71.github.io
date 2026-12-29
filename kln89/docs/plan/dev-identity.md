# Package dev-identity

**Blocked: it waits for the KLN 89's own names.** The unit answers to names of the KLN 90B for now (house rules,
section 7), and the developer section documents it that way. When the aircraft developer agrees to the change and
the unit gets its own identity, a pin move brings the new names, and this package brings the site into line. The
maintainer expects it between the packages of the plan and before the final pass (2026-12-18); it is a reminder
until then, and its session plans the detail from the difference between the two pins.

## What it does

- **The pin move** by the `update-pin` skill. The generated lists then show every name that changed; the name check
  gets the new prefix (a single value, `kln89/docs/plan/dev-tooling.md`) and fails on every page that still gives an
  old name.
- **Every developer page** to the new names, by its writer and the facts reviewer. Adding the unit to an aircraft:
  the section `#names-shared-with-the-kln-90b` goes or shrinks to what is still borrowed, and the entry in panel.cfg and the size
  of the panel are checked anew. Differences from the KLN 90B: the rows on what is borrowed go, and the computed
  lists change by themselves. Package detection: whether an aircraft can now tell the two units apart.
- **The pages of the pilot's manual that give a borrowed name or a consequence of one,** as far as they are written
  by then: External hardware with its download files, and the statement on Installation that the two packages
  cannot be installed together.
- **Bundling the unit with your aircraft** (`developers/bundling`), made from
  `kln90b/src/content/docs/developers/bundling.mdx`. At the planning session the unit read its files from a path
  fixed in its code (`vendor/kln89/kln89/src/BorrowedIdentity.ts`, used in `vendor/kln89/kln89/src/KLN89BCore.ts`)
  and had no key for another path, so the page could not be written. The session checks what the unit offers then,
  and adds the page to the sidebar and to the overview.
- **The house rules:** section 2's list of the places that name the other unit, and section 7, are brought up to
  date, and so is the note on the update of the names in the coordinator prompt if one was added.

## Not in this package

The page "Differences from the KLN 89" of the KLN 90B site, which follows at some point after version 1.0 of the
KLN 89 (house rules, section 7).

## Notes from dev-setup

- The section "Names shared with the KLN 90B" of Adding the unit to an aircraft and the rows of Differences that rest on it (the package's files,
  the left outer knob events, package detection, bundling) are rewritten by this package.
- The change of the names is kln90b issue 595. With it both units are supported together (maintainer, 2026-12-26). This package then adds
  what an aircraft for both needs, which the pages leave out until then: Package detection, the keys `LVarPrefix` and `FlightPlannerId`
  for reading both units by one set of names, and on Differences what such an aircraft keeps for the KLN 90B.

## Notes from help-quickstart

- External hardware of the pilot's manual gives the borrowed names in the table of its events and in its examples; the download files are written by
  `npm run hardware-files`, which lists each event under a readable name made from its constant (`KLN89_OBS`) (2026-12-29). The places carry the comment
  `kln90b#595`.
