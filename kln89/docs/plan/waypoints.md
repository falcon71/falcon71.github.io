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

## Likely split

The USR chapter with User waypoints as a package of its own.

## Notes from controls

Paths are below `vendor/kln89/kln89/src/`; found by the research of the package controls (2026-12-27).

- The approval: CRSR leaves it on the page shown, with the cursor on, and the waypoint becomes the current one of its type (`pages/WaypointConfirmPage.tsx:78-83`). An airport is shown on APT 1 to APT 6 only (`:57-59`); of several APT 4 or APT 5 pages only the first shows, although the page identification has the `+` (`:118-121`; kln90b#638, the maintainer checks the trainer): the paragraph gets the comment with the issue, unless the check finds the behavior right. A step of the outer knob drops the entry and shows the next page type.
- The duplicate list stands nearest first (`controls/editors/WaypointEditor.tsx:401-409`). On a waypoint page the nearest of two waypoints with one identifier shows with `Dup` / `Ident`; the scan finds the other.
- An unknown identifier opens the page with the ways to create a user waypoint at once, without a question; on OTH 3 it shows `Invald` / `Ent`. Newer commits of the branch let `Ref` of USR 2 refuse it with `NoSuch` / `Wpt` (kln90b issue 635); check the pin.
- CLR on an open identifier closes the entry and the old value returns; only on the Direct To page it blanks the field (`WaypointEditor.tsx:461-467`).
- The scan speeds up when the knob is turned again within 350 ms (`pages/WaypointPage.tsx:36-39`); the database does not wrap, and the nearest list stands in front of its first entry.
- With the cursor on the identifier of a waypoint page the pulled knob scans the waypoints that share the characters left of the cursor (`WaypointPage.tsx:544-561`). A screen of it stages: APT 1 of KSEA, cursor on the third character, knob pulled: `EA` flash together.
- USR 0 with one stored user waypoint cannot scan back to it: the step starts at the last match and never shows it (`WaypointPage.tsx:658-669`). A minor bug candidate; check it before the page describes the scan of USR 0.

## Notes from power-on

Paths are below `vendor/kln89/`; found by the research and the review of the package power-on (2026-12-27).

- `Recycle Power to Use` / `Valid Data Base Data` (`kln89/src/data/RecycleMessage.ts`) is posted only by a date entered on SET 2, and only when the entry moves the date across the day the cycle takes effect, compared with the date at the power-on (`kln89/src/pages/Set2Page.tsx:123-133`). An entry on the Initialization page never posts it.
- `Data base Outdated` / `All Data Must Be` / `Confirmed Before Use` is posted when a current database expires while the unit is on, also by a date entered on the Initialization page (`kln89/src/KLN89BCore.ts:129,734`). A database that is already expired at the power-on posts nothing; the Database page says it.
- A date before the cycle takes effect still shows `Expires` on the Database page (`klncore/src/data/navdata/Database.ts`).
- On the Initialization page a waypoint is taken with one ENT, without approval, and an unknown identifier shows `NoSuch` / `Wpt` and opens no creation of a user waypoint. The Duplicate Waypoint page is the full-screen list there too (`kln89/src/pages/startup/StartupDuplicateWaypointPage.tsx`).
- Power-on and initialization links the planned anchors `#recycle-power-to-use`, `#data-base-out-of-date` and `#entering-an-identifier`.
