# Package waypoints (4)

Waypoints and the database; User waypoints; the USR chapter. Needs controls. Researcher and writers: Sonnet.
Reviewer: Opus. `kln90b/docs/plan/waypoints.md` and `kln90b/docs/plan/waypoint-pages.md` say how the KLN 90B's
pages are built.

| Page | Made from | Carry-over, and what to check in the code |
| --- | --- | --- |
| Waypoints and the database (`operation/waypoints`) | `operation/waypoints.mdx` | Same logic. The waypoint types differ (no supplemental waypoints; user waypoints are a type of their own). Entering an identifier with the first character of a setting (`vendor/kln89/kln89/src/controls/IdentCells.ts`, `controls/editors/WaypointEditor.tsx`); the scan (`vendor/kln89/kln89/src/pages/WaypointPage.tsx`, a copy of the KLN 90B's and so to be checked statement by statement); duplicates and the approval (`DuplicateWaypointPage.tsx`, `WaypointConfirmPage.tsx`); the database and its messages (`vendor/kln89/klncore/src/data/navdata/`) |
| User waypoints (`operation/user-waypoints`) | `operation/user-waypoints.mdx` | Largely anew: creating through the choices of a page of its own, by coordinates, by radial and distance, at the present position, and from the page of the present position (`vendor/kln89/kln89/src/pages/UsrPage.tsx`, `UserWaypointCreationPage.tsx`, `SaveWaypointPage.tsx`, `vendor/kln89/kln89/src/data/UserWaypointCreation.ts`); the limit (`vendor/kln89/kln89/src/settings/KLN89BUserWaypoints.ts`); deleting on the list (`Oth4Page.tsx`); the waypoints the unit creates by itself (`vendor/kln89/klncore/src/services/TemporaryWaypointDeleter.ts`) |
| USR chapter (`pages/usr`) | `pages/sup.mdx`; the user waypoint sections of `pages/apt.mdx`, `pages/vor.mdx`, `pages/ndb.mdx`, `pages/int.mdx` | The pages and fields of a user waypoint (`vendor/kln89/kln89/src/pages/UsrPage.tsx`); the reference of a user waypoint is the INT chapter's topic (`vendor/kln89/kln89/src/data/ReferenceMeasure.ts`), one sentence and the link; remarks as the APT chapter owns them |

The page that lists the user waypoints and the page that lists the remarks are pages of the OTH chapter (package
receiver-oth); this package writes their tasks and leaves planned links to the pages.

**Owners written later.** The USR chapter links the reference waypoint of the INT chapter and the remarks of the
APT chapter, which the next package writes. The links are planned, with the KLN 90B's anchors; the package
waypoint-pages creates them.

## Sections (planned 2026-12-28, after the research)

The left and right pages of the KLN 90B are one page area here, and a user waypoint is a waypoint type of its own (USR): an identifier, a
position and a remark, nothing else. That is the reason of nearly every changed sentence.

### Waypoints and the database (`operation/waypoints`, sidebar order 1)

1. Summary.
2. `#the-database`: the five waypoint types and their pages; user waypoints stand on the USR pages only and are not mixed into the other
   lists. The section on the empty lists goes: no message, and only the USR list is ever empty (USR chapter, `#no-user-waypoints-stored`).
   `#data-base-outdated` (the unit's text, so the anchor differs from the KLN 90B's), `#recycle-power-to-use` (it concerns the day the
   cycle takes effect; a unit difference, each unit has its own code), `#d-base-expire` (the KLN 90B's `OUTDATED DB`).
3. `#entering-an-identifier`: `#on-a-waypoint-page`; `#in-a-field-of-another-page` (the KLN 90B's "In a field of a left page"), with the
   first character of SET 5. The section `NO SUCH WPT` goes: nearly every field offers to create a user waypoint; the two exceptions are one
   bullet (the Initialization page, linked to Power-on; OTH 3 with `Invald` / `Ent`).
4. `#scanning-through-the-database`: a nearest list stands in front of all five lists.
5. `#duplicate-identifiers`: `#choosing-between-duplicate-identifiers`, `#dup-ident`.
6. `#approving-the-waypoint-page`: which pages show; ENT, CLR, the outer knob, CRSR. The section "Taking the waypoint of the right page"
   goes; one sentence says that the Direct To button takes the waypoint a page shows, with the link to `/kln89/operation/direct-to/#the-default-waypoint`.
   The `+` of APT 4 and APT 5 on the approval: kln90b#638.
7. `#the-act-pages`: the concept only.
8. `#changing-the-data-of-a-database-waypoint`.
9. `#where-to-go-next`.

### User waypoints (`operation/user-waypoints`, sidebar order 2)

1. Summary: what a user waypoint is, the limit.
2. `#creating-a-user-waypoint`: the ways in one paragraph or list, then
   `#creating-a-waypoint-on-the-usr-pages` (USR 0 and its three choices; the present position; a latitude and longitude; how a creation is
   given up), `#creating-a-waypoint-from-a-reference-waypoint` (`User Pos R/D?`; the paragraph on an unknown `Ref` carries kln90b#635, fixed on
   the branch and not at the pin), `#creating-a-waypoint-from-the-direct-to-page-or-a-flight-plan` (and from every other field that offers it).
   "Creating a user VOR or a user NDB" goes.
3. **New** `#saving-the-present-position`: from NAV 2, the offered identifier, the question to overwrite.
4. `#usr-db-full`.
5. `#editing-a-user-waypoint`.
6. `#deleting-a-user-waypoint`: on OTH 4, the two refusals.
7. `#waypoints-the-unit-creates-by-itself`: only those of a route from the EFB.
8. `#keeping-user-waypoints`: one sentence and the link.
9. `#where-to-go-next`.

### USR chapter (`pages/usr`, `sidebar.order` 5; the order of the page reference is APT 1, VOR 2, NDB 3, INT 4, USR 5, ACT 6, NAV 7, FPL 8, CAL 9, SET 10, OTH 11, ALT 12)

1. The opening sentences, one of them the link to Waypoints and the database.
2. `## USR 1: position and bearing`, with `### A nearest user waypoint` (as the VOR chapter's "A nearest VOR").
3. `## USR 2: reference waypoint, radial and distance`: the reference search is the INT chapter's topic, one sentence and the link
   (`/kln89/pages/int/#the-reference-waypoint`, planned); what only USR 2 does.
4. `## USR 3: waypoint remarks`: the rules shared with airports are the APT chapter's (`/kln89/pages/apt/#apt-6-airport-remarks`, planned), except the letter
   and what only a user waypoint does (deleting the waypoint deletes its remark).
5. `## USR 0: creating a user waypoint`, with `### No user waypoints stored`.
6. `## Where the USR pages are used`.

## Screens

| Screen | Page |
| --- | --- |
| `pages/apt/apt-1-ksea-cursor`, `direct-to/ident-entry` (exist) | Waypoints and the database |
| `waypoint/dup-page`, `pages/apt/apt-confirm`, `pages/act/apt-act-1` | Waypoints and the database |
| `pages/usr/usr-0-new-waypoint` (the three choices), `pages/usr/usr-1-user-pos` (the latitude accepted, the longitude open), `pages/usr/usr-2-create-by-radial` | User waypoints |
| `direct-to/create-waypoint`: the choices over the Direct To page | User waypoints |
| `waypoint/save-position`, `waypoint/save-position-overwrite` | User waypoints |
| `pages/usr/usr-db-full` | User waypoints |
| `pages/oth/oth-4-user-waypoints`, `pages/oth/oth-4-delete-question`, `pages/oth/oth-4-used-in-fpl` | User waypoints |
| `pages/usr/usr-1-user-waypoint` | User waypoints, USR chapter |
| `pages/usr/usr-1-nearest`, `pages/usr/usr-2-user-waypoint`, `pages/usr/usr-3-remarks`, `pages/usr/usr-0-none-stored` | USR chapter |

No counterpart: the KLN 90B's `waypoint/no-sup-wpts`, `waypoint/no-such-wpt`, `waypoint/take-right-before` and `-after`. `Dup` / `Ident` is not staged, as
in the KLN 90B manual.

## Changes to earlier pages

- Power-on and initialization: the link to `#data-base-out-of-date` goes to `#data-base-outdated`.

## As written (2026-12-28)

The sections and anchors above are the pages', reviewed in two rounds. All planned screens were staged. `#saving-the-present-position` is a section of its own after
`#creating-a-user-waypoint`. User waypoints from "Creating a waypoint on the USR pages" to "Saving the present position" and the whole USR chapter are largely new
text; read them as new pages. Waypoints and the database compares well with its source.

- `Recycle Power to Use`, the nearest of several waypoints with one identifier, CLR on the approval, the ACT scan that wraps and the nearest list of all five types
  are unit differences: each unit has its own code for them. The package has no pin difference.
- A change for both: the VORs of the database include DME-only stations (the bullet on VORs of both sites).
- Two places carry kln90b#635 (the bullet "None" of `#in-a-field-of-another-page`, the unknown reference of `#creating-a-waypoint-from-a-reference-waypoint`), which
  is fixed on the branch and not at the pin; one carries kln90b#638 (the approval).
- Filed: kln90b#642 (the scan from an unmatched identifier never gets back to the only user waypoint). No paragraph describes the case, so none has a comment.
- A change for both, from the maintainer's review: the Simulator only box in `#waypoints-the-unit-creates-by-itself`.
- A user waypoint named `0`, made with `Present Pos?` while none is stored, is no bug (review); the USR chapter says it in a clause.

