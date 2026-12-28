# Package waypoint-pages (5)

The APT, VOR, NDB, INT and ACT chapters. Needs waypoints. Writers: Sonnet, one for APT and one for the rest.
Reviewer: Opus. `kln90b/docs/plan/apt.md` and `kln90b/docs/plan/waypoint-pages.md` say how the KLN 90B's chapters
are built; the APT chapter is the KLN 90B's example of the page reference, and the first of these chapters to be
approved becomes the KLN 89's example of a described screen (`kln89/docs/manual-plan.md`, "Example pages").

| Chapter | Made from | What to check in the code (`vendor/kln89/kln89/src/pages/`) |
| --- | --- | --- |
| APT (`pages/apt`) | `pages/apt.mdx` | The airport pages hold their contents in another order and split (`AptPage.tsx`, `AirportRows.ts`, `RemarkRows.ts`): each section of the KLN 90B chapter is moved to the page that has its content, and a page without a counterpart goes. APT 7 and APT 8 (`Apt7Page.tsx`, `Apt8Page.tsx`) state the two rules of procedure selection plainly (style guide, section 17) and link the procedure pages. Which pages a unit has depends on what it is approved for (`PageTrees.ts`): Availability box |
| VOR, NDB, INT (`pages/vor`, `pages/ndb`, `pages/int`) | the same | Two pages each (`VorPage.tsx`, `NdbPage.tsx`, `IntPage.tsx`); the KLN 90B chapters' sections on a waypoint defined by the pilot go; the reference waypoint stays the INT chapter's topic |
| ACT (`pages/act`) | `pages/act.mdx` | One stop of the outer knob whose pages are those of the active waypoint's type (`ActPage.tsx`); the scan through FPL 0 |

The nearest variant of each page is this package's; the lists themselves are Nearest's (planned links).

## Likely split

APT alone, as in the KLN 90B's plan.

## Sections (planned 2026-12-28, after the research)

An airport's data is spread over other pages than on the KLN 90B, a waypoint has two pages where the KLN 90B has one, and no waypoint of
these types can be defined by the pilot. That is the reason of nearly every changed sentence.

### APT (`pages/apt`, `sidebar.order` 1)

1. Summary.
2. `## The APT pages: one airport on every page`, with `### The ACT pages of an airport`. "User-defined airports" goes; the unknown
   identifier is Waypoints and the database's.
3. `## APT 1: name, city and elevation` (the KLN 90B's APT 1 and parts of its APT 2), with `### A nearest airport` (what changes on APT 1
   and APT 2; the cursor on the rank is Nearest's, one sentence and the link).
4. `## APT 2: position and bearing`.
5. `## APT 3: airspace, time zone and approaches` (the KLN 90B's APT 1 and APT 2).
6. `## APT 4: runways` (the KLN 90B's APT 3 without the diagram).
7. `## APT 5: communication frequencies` (its APT 4).
8. `## APT 6: airport remarks` (its APT 5; the owner of the rules of all remarks, the anchor is linked already).
9. `## APT 7: SID and STAR procedures`, with `### Selecting a SID or a STAR`, `### Questions before the load`.
10. `## APT 8: approaches` (Availability box), with `### Selecting an approach`, `### Questions before loading an approach`.
11. `## Where the APT pages are used`.

### VOR, NDB, INT (`sidebar.order` 2, 3, 4)

- VOR: summary; `## VOR 1: frequency and position`, with `### A nearest VOR`; `## VOR 2: magnetic variation and bearing`;
  `## Where the VOR pages are used`.
- NDB: summary; `## NDB 1: frequency and position`, with `### A nearest NDB`; `## NDB 2: bearing and distance`; `## Where the NDB pages are used`.
- INT: summary; `## INT 1: position and bearing`, with `### A nearest intersection` (as the USR chapter's);
  `## INT 2: reference waypoint, radial and distance`, with `### The reference waypoint` (the owner; the USR chapter and User waypoints
  link it); `## Where the INT pages are used`.
- The general sentence (Waypoints and the database) stands in the summary, as in the USR chapter.

### ACT (`sidebar.order` 6)

The KLN 90B's sections and anchors: `## ACT pages: the waypoint pages of the active waypoint`, `### Which pages the active waypoint has`,
`### Scanning through FPL 0`, `### A direct-to waypoint outside the flight plan`, `### No Active Waypoint` (the unit's text in code
formatting, the anchor `#no-active-waypoint`), `## Where the ACT pages are used`.

## Screens

KSEA, KPDX, KYKM, KTIW, PAE, FHR, LOFAL, OLM, CAKPU as on the KLN 90B's screens.

| Screen | Shows |
| --- | --- |
| `pages/apt/apt-1-ksea-cursor`, `pages/apt/apt-confirm`, `pages/act/apt-act-1` (exist) | |
| `pages/apt/apt-1-ksea`, `pages/apt/apt-1-nearest`, `pages/apt/apt-2-nearest` | APT 1, APT 2 |
| `pages/apt/apt-2-ksea`, `pages/apt/apt-3-ksea` | APT 2, APT 3 |
| `pages/apt/apt-4-ksea` | APT 4, the two longest runways |
| `pages/apt/apt-5-kykm` | APT 5 |
| `pages/apt/apt-6-ktiw`, `pages/apt/apt-6-no-remarks` | APT 6 |
| `pages/apt/apt-7-sids-ksea`, `apt-7-stars-ksea`, `apt-7-none`, `apt-7-runway`, `apt-7-transition`, `apt-7-load`, `apt-7-add-airport`, `apt-7-replace` | APT 7 |
| `pages/apt/apt-8-approaches-ksea`, `apt-8-iaf`, `apt-8-load`, `apt-8-load-scrolled`, `apt-8-none` | APT 8 |
| `pages/vor/vor-1-pae`, `pages/vor/vor-2-pae`, `pages/vor/vor-1-nearest` | VOR |
| `pages/ndb/ndb-1-fhr`, `pages/ndb/ndb-2-fhr`, `pages/ndb/ndb-1-nearest` | NDB |
| `pages/int/int-1-lofal`, `pages/int/int-1-nearest`, `pages/int/int-2-lofal`, `pages/int/int-2-reference` (another reference entered) | INT |
| `pages/act/act-vor-olm`, `act-terminal-fix` (CAKPU), `act-direct-to`, `act-no-active` | ACT |

Not staged: the notice of an airport without frequencies on APT 5 (no US airport of the extract lacks them; the text quotes it).

No counterpart: every screen of a waypoint defined by the pilot, the runway diagram, APT 6 of the services.

## As written (2026-12-28)

The sections and anchors above are the pages', reviewed in two rounds; all planned screens but the one named above were staged. The notes of
the packages controls and waypoints are used. APT 4, INT 2 and the paragraph on the top line of the ACT pages hold the most new text; the rest compares well with
its source.

- **A pin difference:** APT 4 lists every runway (kln90b issue 566, which the KLN 90B's pin lacks); the paragraph has the mark. Everything else that differs is a unit difference.
- **Changes for both:** the stations that the search for the reference waypoint takes (INT), and the example of an identifier that the unit completes (`KSE` shows `KSEA`; the old
  one held only in the extract of the screens). The site keeps runs of blanks in quoted screen text (`shared/site/styles/theme.css`), which the names of approaches need.
- **kln90b#635** concerns `Ref` of USR 2 alone: INT 2 is right to open the creation. The USR chapter has a comment for it now.
- **Open:** APT 4 of an airport whose helipad stands among its runways shows `NaN` with the extract (2S1). Whether the simulator delivers such entries is not known (kln90b#476 left it open
  too); one look at such an airport in the simulator decides whether it is a bug of both units.
- Nothing on these pages is said about an airport that the approval leaves behind, a DME-only station as the reference, or an ACT page that keeps its waypoint when nothing is active: a pilot
  hardly ever meets them.
- The helpers for the screens of APT 7 and APT 8 are `kln89/screens/shared/apt-pages.ts` and `apt-7-8.ts`; the procedure packages can use them.
