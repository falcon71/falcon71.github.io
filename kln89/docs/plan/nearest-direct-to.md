# Package nearest-direct-to (6)

Nearest; Direct-to. Needs waypoint-pages. Writers: Sonnet. Reviewer: Opus. `kln90b/docs/plan/nearest-direct-to.md`
says how the KLN 90B's pages are built; Direct-to there is the example of a task page.

## Nearest (`operation/nearest`)

Made from `kln90b/src/content/docs/operation/nearest.mdx` and the sections of `pages/oth.mdx` on the flight service
stations and the Center frequencies. Same function, reached another way.

- The unit has a button for it, and a menu (`vendor/kln89/kln89/src/pages/NearestMenuPage.tsx`); the KLN 90B page's way through
  the scan and its shortcut over the message page are to be checked, not assumed.
- More kinds of lists (`vendor/kln89/kln89/src/data/navdata/NearestLists.ts`, `vendor/kln89/klncore/src/data/navdata/NearestList.ts`); the
  criteria for airports are a SET page.
- **New:** the nearest special use airspaces with their pages (`NearestSuaPage.tsx`,
  `vendor/kln89/kln89/src/data/navdata/NearestSuaList.ts`), and the choices for flight service and Center (`NearestFssPage.tsx`,
  `NearestCtrPage.tsx`). They are pages of no type; this page shows and explains them.

## Direct-to (`operation/direct-to`)

Made from `kln90b/src/content/docs/operation/direct-to.mdx`. Same logic (`vendor/kln89/klncore/src/services/ModeController.ts`,
`vendor/kln89/kln89/src/data/PilotDirectTo.ts`, `vendor/kln89/kln89/src/pages/DirectToPage.tsx`). To check statement by statement: where the
page appears, the order of the sources of the default waypoint, canceling, recentering, the direct-to in OBS mode.
**New:** the page that asks which use of a waypoint is meant when an approach uses it more than once
(`ApproachWaypointUsePage.tsx`); Non-precision approaches links here.

## Sections (as written, 2026-12-28)

### Nearest (`operation/nearest`, `sidebar.order` 3)

The button is the way in; the shortcut over the message page does not exist. The user waypoints have a list of their own, so nothing is said about
mixing them into the others.

1. Summary: the lists, <kbd>NRST</kbd>, and <kbd>NRST</kbd> <kbd>ENT</kbd> for the nearest airport.
2. `## The nearest lists` (`#the-nearest-lists`, linked already): the five lists, what each holds, the position they measure from, the renewal.
3. `## Showing a nearest list` (`#showing-a-nearest-list`, linked already): the menu (screen `nearest/menu`), the procedure with the button, what a nearest page
   shows (screens `pages/apt/apt-1-nearest`, `pages/vor/vor-1-nearest`); then `### Scanning into a nearest list` (the KLN 90B's way), `### The page keeps its waypoint`,
   `### The cursor on the rank` (linked already; screen `pages/apt/apt-1-nearest-cursor`), `### Leaving a nearest list`.
   "Finding the nearest airport quickly" goes: the cursor of the menu starts on `APT?`, so the procedure says it.
4. `## No airport in the nearest list`: `No` `Nrst` (screen `nearest/no-nearest-apt`) and its causes.
5. `## Setting the nearest airport criteria`: SET 6 (screen `pages/set/set-6-cursor`).
6. `## Flying to a nearest waypoint`.
7. `## The nearest airspaces, flight service stations and Center`: the pages of the menu's last choices, how they are left, Direct To there. With
   `### SUA 1 and SUA 2: nearest special use airspaces` (screens `pages/sua/sua-1`, `pages/sua/sua-1-inside`), `### FSS 1: flight service stations` (from OTH 1 of the
   KLN 90B; screen `pages/fss/fss-1`, with the synthetic frequency of KSEA the maintainer approved for the KLN 90B's `oth-1-seattle`) and
   `### CTR: the Center at your position` (from its OTH 2; screen `pages/ctr/ctr`).
8. `## Where to go next`.

SUA 2 repeats the first two lines of SUA 1 and shows nothing else: one sentence, no screen.

### Direct-to (`operation/direct-to`, `sidebar.order` 4)

The KLN 90B's sections and anchors in its order. What changes nearly every section: the unit shows one page at a time, a default waypoint is flown with one
<kbd>ENT</kbd> without its waypoint page, NAV 1 shows after every direct-to, and the unit never turns the external indicator.

1. Summary.
2. `## Flying direct to a waypoint` (screens `direct-to/ident-entry` and `pages/apt/apt-confirm`, which exist), with `### What the unit does` (screen `direct-to/nav-1`;
   the messages `Adj Nav Crs` `to nnn°` and `GPS Course is nnn°`, owned by Modes of operation).
3. `## The default waypoint` (screen `direct-to/default-waypoint`, the counterpart of the KLN 90B's `direct-to/approval`; nothing is approved here).
4. `## Leaving the Direct To page`: <kbd>CLR</kbd> twice first, then <kbd>CRSR</kbd> and a knob.
5. `## Flying direct to a waypoint of the flight plan` (screen `direct-to/fpl-0`), with the new `### Used as: a waypoint of the approach that FPL 0 holds more than once` (screen
   `direct-to/used-as`; the approach VOR-A of KYKM and its fix YKM). Non-precision approaches links here.
6. `## Recentering the D-bar`.
7. `## Canceling a direct-to`.
8. `## Flying a direct-to in OBS mode` (screen `direct-to/obs-activate`), with `### CRS nnn° in the status column` (screen `direct-to/obs-crs-message`), which appears only where
   the unit reads the external indicator.
9. `## Where to go next`.

## Anchors

- Nearest: `#the-nearest-lists`, `#showing-a-nearest-list` (`#scanning-into-a-nearest-list`, `#the-page-keeps-its-waypoint`, `#the-cursor-on-the-rank`,
  `#leaving-a-nearest-list`), `#no-airport-in-the-nearest-list`, `#setting-the-nearest-airport-criteria`, `#flying-to-a-nearest-waypoint`,
  `#the-nearest-airspaces-flight-service-stations-and-center` (`#sua-1-and-sua-2-nearest-special-use-airspaces`, `#fss-1-flight-service-stations`,
  `#ctr-the-center-at-your-position`).
- Direct-to: the KLN 90B's, with `#used-as-a-waypoint-of-the-approach-that-fpl-0-holds-more-than-once` added and `#crs-nnn-in-the-status-column` in place of
  `#crs-nnn-in-the-status-line`.

## As written (2026-12-28)

Reviewed in two rounds. Both pages compare well with their sources, except the menu, the airspaces and `Used as:`, which are new text.

- **Screens not staged:** `*A/C BELOW SUA*` and an MOA or a restricted area (the extract holds only Class B, Class C and the Centers), and SUA 2, which adds nothing. `fss-1` uses the
  synthetic frequency of KSEA. The screen `direct-to/used-as` starts 40 NM from KYKM, because the approach arms within 30 NM and raises a message.
- **The renewal of the lists** is given as about 15 seconds: the period in the code is a measurement.
- **Every difference is a unit difference;** no pin difference was found.
- **A change for both:** in Leaving the Direct To page, the step of the outer knob acts on the cursor of the page beneath when that is on.
- **Corrected on earlier pages:** the inner knob on the airspace, flight service and Center pages (Controls and display); "the shortcut to it" in the APT, VOR and NDB chapters.

## Bug candidates (2026-12-28, waiting for the maintainer)

- NAV 4 with the inner knob pushed in, past the missed approach point: the Direct To button offers the missed approach point instead of the first waypoint of the missed approach (`vendor/kln89/kln89/src/pages/Nav4Page.tsx:321-328`,
  `DirectToPage.tsx:145-152`; reproduced on a screen; the newest commit e1ca525d has it too). Direct-to describes it in `#the-default-waypoint`; its comment still says `kln90b#NNN`.
- `CTR?` outside every Center opens a blank page instead of answering `No` `Nrst` (`NearestMenuPage.tsx`, `choose`). Nearest describes the blank page, without a comment until the issue is filed.
