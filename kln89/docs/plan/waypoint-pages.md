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

## Notes from waypoints

Paths are below `vendor/kln89/kln89/src/`; found by the research and the review of the package waypoints (2026-12-28).

- **Links that wait for this package:** the INT chapter's `#the-reference-waypoint`, the APT chapter's `#apt-6-airport-remarks` (the heading "APT 6: airport remarks") and `/kln89/pages/act/`.
- The page reference has the order APT 1, VOR 2, NDB 3, INT 4, USR 5, ACT 6 and so on (`sidebar.order`).
- An unknown identifier on APT, VOR, NDB and INT brings no offer: dashes on APT 1 to APT 3 and the VOR, NDB and INT pages, `No Matching` / `Waypoint` on APT 4 to APT 8. Leaving the page brings the last waypoint back (`pages/WaypointPage.tsx:769-778`). Waypoints and the database says the first half.
- VOR: what is typed and what is scanned is the same: VOR, VOR/DME and VORTAC stations and DME-only stations. Localizers, VOTs and TACAN-only stations are not in the database (`klncore/src/data/navdata/DatabaseVor.ts`). The KLN 90B's VOR chapter says so; carry it over without the user-defined VORs.
- INT: an entered reference holds while the page stays and gives way to the nearest VOR when you leave it; USR 2 does the same and links here, so the rule belongs into `#the-reference-waypoint`. While `Ref` is typed, INT 2 dashes `Rad` and `Dis`, and USR 2 keeps their numbers. The nearest VOR is searched within 1,000 NM; without one the values are dashes. An unknown `Ref` on INT 2 opens the creation of a user waypoint.
- Remarks (APT 6 and USR 3): three lines of 16 characters, A to Z, 0 to 9, `-` and blank; the first step of the inner knob clears the line; ENT stores it. 100 waypoints, airports and user waypoints together; the 101st gives `Remrks` / `Full` and the message `All Wpt Remarks Used` / `Delete on OTH 5 Page`; a blanked remark stays listed until it is deleted on OTH 5 (`pages/RemarkRows.ts`). `[Remarks]` stands where there is none. The remark of a user waypoint is deleted with it (USR chapter).
- ACT: ACT 1 to ACT 3 for a user waypoint, marked `U`; only the remark lines can be changed there (`pages/UsrPage.tsx:812`). The scan through FPL 0 wraps both ways, includes a direct-to waypoint outside the plan and lands on ACT 1 (`pages/ActPage.tsx:255`); a unit difference to the KLN 90B. `No Active` / `Waypoint`. The screen `pages/act/apt-act-1` exists.
- `D Base` / `Expire` on APT 7, APT 8, ACT 7 and ACT 8 when the cursor is turned on; not when FPL 0 opens APT 7 to change a procedure (`pages/Apt7Page.tsx:140,238-246`).
- The USR chapter (`pages/usr`) is written and may serve as the form of a nearest variant and of `Ref`.
