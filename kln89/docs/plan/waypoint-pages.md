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

## Notes from controls

Paths are below `vendor/kln89/kln89/src/`; found by the research of the package controls (2026-12-27).

- ACT does not follow a sequencing while it is shown; it shows ACT 1 of the active waypoint when it is selected again (`pages/ActPage.tsx:107-120`). The identifier of an ACT page takes no cursor (`WaypointPage.tsx:287-290`).
- The cursor on rank 1 of APT 1 or APT 2 follows the nearest airport (`pages/WaypointPage.tsx:370-399`).
- The `+`: APT 4 with more than two runways, APT 5 with more than three frequencies, APT 7 with SIDs and STARs, the same ACT pages. APT 4 of KSEA shows `APT+4`.
- Which ACT pages have no field for the cursor was not checked page by page.
