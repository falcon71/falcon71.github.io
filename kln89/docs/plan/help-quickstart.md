# Package help-quickstart (16)

Quickstart; External hardware; FAQ and troubleshooting; Known limitations; Contact. Needs messages: these pages
summarize the others. Writers: Sonnet. Reviewer: Opus. `kln90b/docs/plan/getting-started.md` and
`kln90b/docs/plan/help.md` say how the KLN 90B's pages are built.

| Page | Made from | Notes |
| --- | --- | --- |
| Quickstart (`getting-started/quickstart`) | `getting-started/quickstart.mdx` | The same four things in a few sentences each, for another front panel and screen (style guide, section 17, "Quickstart"). **The knob demo** walks the KLN 89's page tree with one pair of knobs: `kln89/src/components/KnobDemo.astro`, built ahead of this package. The page exists as a bare page around it, to test it; this package makes the page anew from the KLN 90B's and records the pair (house rules, section 3) |
| External hardware (`help/external-hardware`) | `help/external-hardware.mdx` | The events are names of the KLN 90B (developer section, Adding the unit); the download files are written from the KLN 89's events by the module of dev-tooling. Which tools and community projects of the KLN 90B page serve the KLN 89 is a question for the maintainer |
| FAQ and troubleshooting (`help/faq`) | `help/faq.mdx` | Each question is kept, reworked or dropped by whether a pilot of the KLN 89 would ask it; the two rules of procedure selection stay |
| Known limitations (`help/known-limitations`) | `help/known-limitations.md` | By the KLN 90B's rules (house rules, section 6; style guide, section 10): what the simulation does not do that a pilot might expect, each entry kept, reworked or dropped by whether it holds for the KLN 89, and what the KLN 89 has not built added. The source is the code and the maintainer, not the wiki page, which is the KLN 90B's |
| Contact (`help/contact`) | `help/contact.md` | A plain copy |

## Likely split

The Quickstart with its knob demo as a package of its own.

## Notes from controls

Paths are below `vendor/kln89/kln89/src/`; found by the research of the package controls (2026-12-27).

- Any knob step on the message page also turns the page beneath.
- External hardware: there is one keyboard toggle (`HEvents.ts:38`); it does nothing over the message page and on the start-up pages. On NAV 4 it starts keyboard mode although nothing on the screen shows it.

## Notes from power-on

- The acquisition setting on SET 12 is `Fast` by default, so the first flight needs no setting for it.

## Notes from waypoint-pages

Paths are below `vendor/kln89/kln89/src/`; found by the research and the review of the package waypoint-pages (2026-12-28).

- Known limitations: VOR 1 and NDB 1 have no search by the name of the station, as airports have none (the KLN 90B's entry on the search by name; `pages/VorPage.tsx`, `pages/NdbPage.tsx`).
- FAQ: a transition must be selected, an approach starts only at an IAF (style guide, section 17).

## Notes from nearest-direct-to

Paths are below `vendor/kln89/kln89/src/` (2026-12-28).

- Candidate for Known limitations: SUA 2 has only the name, the type and the rank of the airspace, because the simulator's data names no controlling facility for it.
- FAQ: a KLN 90B pilot's MSG, ENT for the nearest airport is NRST, ENT here; no comparison in the text, the question is how to find the nearest airport.

## Notes from navigation

Paths are below `vendor/kln89/kln89/src/` unless they name klncore (2026-12-28).

- FAQ, "Why does the unit not sequence": `Leg` or a course in the status column; say nothing of the TO/FROM indicator changing to FROM at a waypoint with a leg after it, which it never does.
- FAQ candidate: `Leg` shows although the unit is in OBS mode, when OBS was pressed without an active waypoint (Modes of operation, `#no-act-wpt-in-the-status-column`).

## Notes from vnav-alerts

2026-12-29.

- Known limitations, a candidate: the messages of the airspace alert name no controlling facility and no frequency, because the simulator has no such data (`vendor/kln89/kln89/src/data/navdata/AirspaceAlertTexts.ts`). The KLN 90B's page is the measure for whether it is listed.

## Notes from set-cal

2026-12-29.

- FAQ, `#how-do-i-update-the-database`: SET 3 links this planned anchor. SET 3 loads nothing and ends in `Data Loader` `Not Ready`.
- FAQ, a candidate: the time east of UTC, or half an hour off it, is the zone `LCL` with its offset (`/kln89/pages/set/#the-time-zone`).

## Notes from messages

(2026-12-29)

- `lists/messages` (`Data base Outdated`) links the planned `/kln89/help/faq/#how-do-i-update-the-database`, as Waypoints and the database, the SET chapter and Power-on do.
- Known limitations, if a pilot might miss it: the two airspace messages name no controlling facility.
- After a `Fail` of the self test the pilot loads the flight again; turning the unit off and on hides the fault (`lists/messages/#data-base-errorpubl`).
