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
