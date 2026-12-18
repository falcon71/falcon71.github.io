# Package navigation (7)

Modes of operation; Sequencing and turn anticipation. Needs nearest-direct-to. Researcher, writers and reviewer:
Opus. `kln90b/docs/plan/navigation.md` says how the KLN 90B's pages are built. Kept at the KLN 90B's size: a
mistake here is costly, and the reviewer checks every carried-over sentence.

## Modes of operation (`operation/modes-of-operation`)

Made from `kln90b/src/content/docs/operation/modes-of-operation.mdx` and `pages/mod.mdx`. The modes are the core's
(`vendor/kln89/klncore/src/services/ModeController.ts`, `vendor/kln89/klncore/src/data/navdata/NavCalculator.ts`); how the pilot selects and
reads them is the unit's own.

- The KLN 90B page's sections on the external switch and on the pages of the modes become the OBS button and the
  mode field (`vendor/kln89/kln89/src/controls/ModeField.tsx`, `vendor/kln89/kln89/src/pages/MainPage.tsx`).
- The selected course: read from the indicator or set on the unit (`vendor/kln89/klncore/src/inputs/IndicatorInputs.ts`); the
  course messages (`vendor/kln89/kln89/src/data/ModeMessages.ts`, `CourseMessage.ts`).
- The mode annunciations of the KLN 90B have no counterpart as a list; what the unit shows of the approach modes is
  to be found in the code, not carried over.
- The CDI scale factor is selected on a NAV page (`vendor/kln89/kln89/src/pages/Nav1Page.tsx`); the section and its anchor stay.
- Magnetic variation: the pilot can enter one anywhere (`vendor/kln89/kln89/src/pages/Set2Page.tsx`,
  `vendor/kln89/kln89/src/data/navdata/KLN89BMagvar.ts`), and an approach brings its own; the section is reworked.
- OBS mode without an active waypoint (`vendor/kln89/klncore/src/services/ModeController.ts`): the page describes what the unit
  does.

## Sequencing and turn anticipation (`operation/sequencing`)

Made from `kln90b/src/content/docs/operation/sequencing.mdx`. Same logic (`vendor/kln89/klncore/src/data/navdata/`:
`NavCalculator.ts`, `SequencingGeometry.ts`, `WaypointAlert.ts`, `FlyOverWaypoints.ts`). What changes: where the
waypoint alert shows (`vendor/kln89/kln89/src/controls/StatusColumn.tsx`, `vendor/kln89/kln89/src/pages/Nav1Page.tsx`) and the page of the
setting. The drawing of the KLN 90B page is copied.

## Pin differences to expect

The KLN 89's pin has fixes in this code that the KLN 90B's pin lacks (`git -C vendor/kln89 log` on the files above).
The coordinator sorts each difference the writer reports (house rules, section 3).
