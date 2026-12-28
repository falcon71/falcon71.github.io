# Package flight-plans (9)

Flight plans; the FPL chapter. Needs nav-pages. Researcher and writers: Sonnet. Reviewer: Opus.
`kln90b/docs/plan/flight-plans.md` and `kln90b/docs/plan/flight-plan-pages.md` say how the KLN 90B's pages are
built.

Settled after the research (2026-12-28). The package stays one session, with two writers in parallel, one per page. Headings and anchors
are the KLN 90B's where the section is the same; a heading that quotes the screen quotes the KLN 89's.

## Flight plans (`operation/flight-plans`, `sidebar.order` 5)

Made from `kln90b/src/content/docs/operation/flight-plans.mdx`. What goes: "Taking the waypoint of the right page into a flight plan",
"Reference waypoints", "Center waypoints" with their screens and drawings, and the Good to know box on the right cursor.

1. Summary. `## The flight plans of the unit`: the limits of this unit.
2. `## Creating a flight plan` (screens `flight-plans/create-entry`, `create-approve`, `created`). The ways out of the approval differ per
   button and knob: said once here.
3. `## Adding a waypoint`, with `### Adding at the end`, `### Inserting in front of a waypoint` (screen `flight-plans/insert-entry`).
4. `## Deleting a waypoint` (screen `pages/fpl/fpl-0-delete-question`, exists).
5. `## A full flight plan`, with `### The question to make room` (FPL 0 and the numbered flight plans alike; screen `flight-plans/make-room`)
   and `` ### `Fpl Is` `Full` `` (the KLN 90B's `FPL FULL`, only in FPL 0 here; screen `flight-plans/fpl-full`). The question comes first,
   because it is the normal case on this unit.
6. `## The waypoint type identification page` (screen `flight-plans/type-page`).
7. `## Activating a flight plan` (screens `pages/fpl/fpl-1-use-question`, `flight-plans/after-use`), with
   `### Activating a flight plan inverted` (screen `pages/fpl/fpl-1-invert-question`).
8. `## Storing FPL 0` (screen `pages/fpl/fpl-1-load-question`).
9. `## Deleting a flight plan`, with `` ### `Delete FPL?` `` (`#delete-fpl`; screen `pages/fpl/fpl-1-delete-question`).
10. `## Flying the active flight plan`, `## Editing the active flight plan`, `## Procedures in the flight plan`.
11. `## Loading a route from the EFB`, `## Sending FPL 0 to the EFB`, each with its Simulator only box. That sending needs an output of
    the installation is not said, as in the KLN 90B manual (style guide, section 17, "Tutorial flights").
12. `## Where to go next`.

**The depth.** Left out: that an edit of the plan can link a direct-to with it, that the inner knob on the delete question opens an entry,
the question on an empty plan, an empty route from the EFB.

## FPL chapter (`pages/fpl`, `sidebar.order` 8)

Made from `kln90b/src/content/docs/pages/fpl.mdx` and, for the column beside the waypoints, from D/T 1 to D/T 3 beside an FPL page and
"Dashes and blank rows" of `pages/dt.mdx`.

1. Summary. `## The FPL pages: waypoints in a list` (the rows of FPL 0 and of a numbered flight plan, how the list scrolls; screen
   `pages/fpl/fpl-0-long`).
2. `## FPL 0: the active flight plan` (screen `pages/fpl/fpl-0-active-leg`), with `### The active leg symbol` (screen `pages/fpl/fpl-0-no-fix`),
   `### Procedure headers` (screens `pages/fpl/fpl-0-procedures`, `fpl-0-approach`, `fpl-0-approach-end`),
   `### FPL 0 during a direct-to and in OBS mode` (screens `direct-to/fpl-0`, exists, and `pages/fpl/fpl-0-obs`), `### An empty FPL 0`
   (screen `pages/fpl/fpl-0-empty`).
3. `## FPL 1 to FPL 25: numbered flight plans` (screens `pages/fpl/fpl-1-filled`, `fpl-12-long`), with `### Use? Inverted?` (screens
   `pages/fpl/fpl-1-use-question`, `fpl-1-invert-question`) and `### An empty numbered flight plan` (screens `pages/fpl/fpl-2-empty`,
   `fpl-1-load-question`).
4. `## The column beside the waypoints` (owner of the figures beside a flight plan), with
   - `### Changing the column`: the choices of FPL 0 and of a numbered flight plan, CRSR and CLR, what keeps the choice;
   - `### Distance and estimated time en route` (screen `pages/fpl/fpl-0-ete`; numbered: `pages/fpl/fpl-1-filled` above);
   - `### Estimated time of arrival` (screen `pages/fpl/fpl-0-eta`): the zone is changed on the title, link `/kln89/pages/set/#the-time-zone` (planned);
   - `### Desired track` (screen `pages/fpl/fpl-0-dtk`);
   - `### Dashes and blank rows` (screens `pages/fpl/fpl-0-stopped`, `fpl-0-direct-to-outside`).
5. `## The cursor on an FPL page` (screens `pages/fpl/fpl-0-cursor`, `fpl-0-insert`), with `### The delete questions` (screens
   `pages/fpl/fpl-0-delete-question`, `fpl-1-delete-question`, `fpl-0-delete-fpl`: on FPL 0 the question adds a line).
6. `## Where the FPL pages are used`.

## Planned anchors of later packages that both pages use

`/kln89/operation/approaches/#invald-add-and-invald-del`, `#the-approach-in-fpl-0`, `#the-missed-approach`, `#changing-or-deleting-an-approach`;
`/kln89/operation/departures-arrivals/#changing-a-procedure`, `#deleting-a-procedure`; `/kln89/operation/dme-arcs/#the-dme-arc-waypoint`,
`#moving-the-dme-arc-waypoint`; `/kln89/lists/messages/#wpt-xxxxx-deleted`; `/kln89/lists/scratchpad-messages/#fpl-is-full`, `#usr-db-full`.

## As written (2026-12-28)

Approved by the maintainer on 2026-12-28. Reviewed in two rounds. Sections, anchors and screens are the ones planned above; `fpl-1-dtk` was dropped, because it repeated the courses of `fpl-0-dtk`. Both pages compare well with their sources
(`npm run -s drift -- compare`); "A full flight plan" and "Changing the column" are largely new.

- **Open issues whose fix changes the pages** (hidden comments): kln90b#644, #648, #650, #655, #656, #657 and #658 in the FPL chapter and its screens (`fpl-0-cursor`, `fpl-0-insert`, `fpl-0-procedures`), #646, #657 and #658 on the
  screens `flight-plans/create-entry`, `insert-entry` and `after-use`. When the pin moves past #655 and #657, "The active leg symbol" goes back to the KLN 90B's sentences on the shaft and on the open entry. With #644 the steps of the
  screens `fpl-0-approach`, `fpl-0-approach-end` and `fpl-0-procedures`, which count clicks from the title of the column, need a look.
- **Changes for both, made in the KLN 90B manual** ("Loading a route from the EFB"): only an approach with several initial approach fixes, none of them named by the route, is dropped; without a free identifier the unit reports the
  deleted waypoint alone, `USR DB FULL` comes only with a full user database.
- **Left out of the pages, for DME arcs** (`sid-star.md`): the blank separator at the first and the last waypoint of an arc and what they refuse.
- **`Used as:` inside a SID or a STAR:** the unit asks it there too, the KLN 90B does not; the page leaves the case out. No evidence for a bug.
- **Screens:** `type-page` makes NNUTT a terminal fix in its steps, as the KLN 90B's does. `insert-entry` is on FPL 0 and not on FPL 1, whose three rows hide the waypoint behind the entry. `Press ALT To Set Baro` is ended with ALT in
  `loadProcedures` (`screens/pages/fpl/states.ts`). No screen for `MOVE?` (package sid-star) and none for the EFB, which the generator lacks.
- **Filed:** kln90b#663 (the title `OBS` on a numbered flight plan; comment at "Changing the column") and kln90b#664 (the question to make room deletes more than it says when a SID waypoint stands first; too rare for the page).
- **The arrow on the screens** `flight-plans/insert-entry` (still there beside an open entry) and `pages/fpl/fpl-0-procedures` (its tail on the header): the maintainer asked about both. They are kln90b#657 and kln90b#655; the pin that has the
  fixes corrects the screens.
