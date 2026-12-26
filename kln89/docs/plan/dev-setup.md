# Package dev-setup (D2)

Adding the unit to an aircraft; Differences from the KLN 90B. Needs dev-tooling. These are the two pages the
developer who is integrating the unit now needs first (`kln89/docs/manual-plan.md`, "Aircraft developer section").
Writer: Sonnet. Reviewers: facts (Opus), cuts (Sonnet or Opus). No role reads a real manual.

## Adding the unit to an aircraft (`developers/adding-the-unit`)

Made from `kln90b/src/content/docs/developers/adding-the-unit.mdx`; `kln90b/docs/plan/dev-setup.md` says how that
page is built. Carry-over: copy and rework.

- The sections of the KLN 90B page stay: the entry in panel.cfg, the binding of the power knob, panel.xml with the
  whole sample, Testing the integration (`#testing-the-integration`).
- **Names of controls.** The pilot's manual has not named the controls yet. This package and dev-lists take each
  name from the code (`vendor/kln89/kln89/src/HEvents.ts`), and the coordinator enters it in the word list of the
  house rules as unchecked (house rules, section 4).
- **New, `#borrowed-names`:** the one place that says the unit answers to names of the KLN 90B and what follows for
  an aircraft (house rules, section 7). Pointers: `vendor/kln89/kln89/src/BorrowedIdentity.ts`, `vendor/kln89/kln89/src/HEvents.ts`,
  `vendor/kln89/kln89/src/LVars.ts`, `vendor/kln89/kln89/tools/packageFiles.mts`, `vendor/kln89/kln89/rollup.config.mjs`; what is the unit's own:
  `vendor/kln89/kln89/src/settings/KLN89BPlaneSettings.ts` (the instrument's name), the storage key in `vendor/kln89/kln89/src/KLN89BCore.ts`.
- To check in the code, from the survey: the entry in panel.cfg and the size of the panel are the KLN 90B's, and the
  display takes the middle of it (`vendor/kln89/kln89/KLN89B.scss`); the instrument's name in panel.xml is matched exactly
  (`vendor/kln89/klncore/src/settings/PanelXmlReader.ts`); the two packages hold the same paths.
- The Self Test values for Testing the integration: `vendor/kln89/klncore/src/data/navdata/NavCalculator.ts`,
  `vendor/kln89/kln89/src/data/NavOutputs.ts`, `vendor/kln89/kln89/src/controls/StatusColumn.tsx`. The screen of the Self Test page is the
  first screen of the section; the page of the pilot's manual it would link to does not exist yet, so the link is
  planned (`/kln89/unit/power-on/#the-self-test-page`).
- The page in panel.xml links the keys on the panel.xml page, which the next package writes: planned anchors, the
  path of the key in lower case without dots, as in the KLN 90B's section.

## Differences from the KLN 90B (`developers/differences`)

New (house rules, section 7). The one page that names the other unit throughout. It compares with the KLN 90B as
its site documents it, which is the released one.

- **Form:** a short paragraph at most, then tables by subject, a row per difference: what the KLN 90B's integration
  does, what the KLN 89 needs, and the link to the page with the detail. The lists of names only one unit has are
  the computed ones of dev-tooling, shown by a component, never typed.
- **Subjects, from the survey** (each to be found in the code by the researcher): the package and what is borrowed;
  the instrument's name; the keys of panel.xml (only one unit, another meaning or dependency, and that a key the
  KLN 89 does not know is ignored without a message); the events (the KLN 89's buttons that take events of the
  KLN 90B's left knob, the events it ignores); the LVars (not written, new, another set of values); the SimVars and
  K events not written and those read in addition; what the unit is approved for in place of the KLN 90B's keys for
  it; the course input and the missing course output; no roll steering; the annunciators and switches without keys;
  the sound; the flight planner's id and what the plan holds; failures; bundling.
- **Planned anchors:** the rows link pages of the packages dev-lists, dev-outputs and dev-features. The seam check
  of dev-features goes through every row against the pages as written.
- A difference that exists only because the two pins differ is a row like any other; it disappears from the
  computed lists by itself when a pin moves, and a hand-written row about it is found by the look at this page
  that every pin move includes.

## Notes from the planning session

- The survey found that the unit claims the simulator's GPS variables once at load even when the aircraft has
  disabled it for hot swapping, the behavior kln90b#609 records for the KLN 90B (`vendor/kln89/kln89/src/data/NavOutputs.ts`,
  the constructor; `vendor/kln89/kln89/src/KLN89BCore.ts`, where the hot swap is set up). It belongs to Hot swapping
  (dev-features); the maintainer decides how it is filed.
- The README of this repository says the KLN 89 site holds only a home page; correct it when the first page exists.

## Notes from dev-tooling

- **The lists of the differences page** are `<UnitDifferences list="..." only="kln89|kln90b" />` (`kln89/generator/README.md`). An
  empty list stops the build. At the pin the KLN 89 has no H event, no written SimVar and no K event that the KLN 90B lacks, so
  the page has no heading for these three. The entries link the sections of Controls, Variables and panel.xml on the site of the unit
  that has them; those pages of the KLN 89 come with dev-lists, so the links are planned until then.
- The reads of the fuel SimVars and the light sensor that only the KLN 89 has are in the computed list; what each needs of the
  keys is in the annotations.
- `GPS GSI SCALING`, `GPS VERTICAL ANGLE`, `GPS VERTICAL ANGLE ERROR`, `GPS VERTICAL ERROR` and `GPS HAS GLIDEPATH` are written, but only
  as 0 or false (`vendor/kln89/kln89/src/data/NavOutputs.ts`).
- `H:KLN90B_LeftLargeKnob_Left` and `H:KLN90B_LeftLargeKnob_Right` are the OBS and the NRST button (`EVT_OBS`, `EVT_NRST` in
  `vendor/kln89/kln89/src/HEvents.ts`).
