# Package approaches (11)

Non-precision approaches. Needs sid-star. Researcher, writer and reviewer: Opus. `kln90b/docs/plan/approaches.md`
says how the KLN 90B's page is built. Kept at the KLN 90B's size.

## Non-precision approaches (`operation/approaches`)

Made from `kln90b/src/content/docs/operation/approaches.mdx`. Same logic: the approach modes, their conditions and
the scale along the approach are the core's (`vendor/kln89/klncore/src/services/ModeController.ts`,
`vendor/kln89/klncore/src/data/ApproachMessages.ts`, `ReceiverIntegrityMessages.ts`).

- What the pilot sees and does is the unit's own, and is checked statement by statement: the steps of loading
  (`vendor/kln89/kln89/src/pages/Apt8Page.tsx`, `ApproachSteps.tsx`, `vendor/kln89/kln89/src/data/ApproachLoad.ts`), the approach in FPL 0,
  what shows that the approach is armed or active (the unit's screen may show less than the KLN 90B's; the
  annunciators of the aircraft: `vendor/kln89/kln89/src/Interconnect.ts`), the switch of the aircraft (`vendor/kln89/kln89/src/pages/MainPage.tsx`).
- The variation of an approach and its message (`vendor/kln89/kln89/src/data/ModeMessages.ts`).
- RAIM in an approach links GPS reception and RAIM; the prediction is a page of the OTH chapter.
- Availability box: approaches need a unit approved for them. The two rules and the missing ILS approaches as in the
  KLN 90B page, with its two Good to know boxes (style guide, section 11).
- The drawing of the CDI scale along the approach is copied.
