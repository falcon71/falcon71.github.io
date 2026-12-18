# Package dev-features (D5)

Flight plan; Altitude alert sound; Hot swapping; Package detection; the seam check of the section. Needs dev-outputs.
Writer: Sonnet. Reviewers: facts (Opus), cuts. `kln90b/docs/plan/dev-features.md` and
`kln90b/docs/plan/dev-packaging.md` say how the KLN 90B's pages are built.

| Page | Made from | Carry-over, and what to check in the code |
| --- | --- | --- |
| Flight plan (`developers/flight-plan`) | `developers/flight-plan.mdx` | Copy and rework. The planner's id is a key with a default of the unit's own; what plan 0 and plan 1 hold differs (`vendor/kln89/kln89/src/data/PlannerContent.ts`, `vendor/kln89/klncore/src/services/WTFlightplanSync.ts`); the route exchange with the EFB is the core's (`vendor/kln89/klncore/src/services/KlnEfbLoader.ts`, `KlnEfbSaver.ts`). The survey took the sizes a route is fitted to and the rules at the boot from the submodule's own interface document and did not trace them: trace them |
| Altitude alert sound (`developers/altitude-alert-sound`) | `developers/altitude-alert-sound.mdx` | Copy and rework. One of the two sounds is never played (`vendor/kln89/klncore/src/services/AudioGenerator.ts`); the lamp's variable is new; what happens without the sound's entry (`vendor/kln89/kln89/src/KLN89B.tsx`, `vendor/kln89/kln89/src/data/NavOutputs.ts`) |
| Hot swapping (`developers/hot-swapping`) | `developers/hot-swapping.mdx` | Copy with name changes (`vendor/kln89/kln89/src/SimVarSync.ts`, `vendor/kln89/kln89/src/Hardware.ts`). The KLN 90B page's caution names a variable the KLN 89 does not write. The page carries a paragraph with `kln90b#609`; see the note below |
| Package detection (`developers/package-detection`) | `developers/package-detection.mdx` | Copy with name changes: the page's method works because the names are borrowed (`vendor/kln89/kln89/src/BorrowedIdentity.ts`, `vendor/kln89/kln89/rollup.config.mjs`, `vendor/kln89/kln89/tools/packageFiles.mts`). New: it cannot tell the two units apart, and only one of the two packages can be installed |

## The seam check of the section

In addition to the check of every package: every row of "Differences from the KLN 90B" against the pages as written,
with its link; every planned anchor of the section; `npm run drift` clean for the section; the overview lists the
pages in the order of the index.

## Notes from the planning session

- **kln90b#609 on the KLN 89.** The KLN 90B's Hot swapping page describes that a unit disabled at load still claims
  the GPS variables once, with the hidden comment of that issue. The survey read the same order in the KLN 89's code
  (`vendor/kln89/kln89/src/data/NavOutputs.ts`, the constructor, before the hot swap exists in `vendor/kln89/kln89/src/KLN89BCore.ts`); it was
  not seen in the simulator. Presented to the maintainer in the planning session; the paragraph and its comment are
  carried over as they are unless the issue is fixed at the pin by then.
- Bundling has no page yet; the package dev-identity writes it (`kln89/docs/plan/dev-identity.md`).
