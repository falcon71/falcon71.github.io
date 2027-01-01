# Package set-cal (14)

The SET chapter; Trip planning and calculators; the CAL chapter. Needs receiver-oth, because nearly every SET page
is the setting of a function another page owns. Researcher and writers: Sonnet. Reviewer: Opus.
`kln90b/docs/plan/set.md` and `kln90b/docs/plan/trip-planning.md` say how the KLN 90B's pages are built.

Written and reviewed 2026-12-29. The tables below are the chapters as written. Every planned screen could be staged. For the
maintainer's reading: in the SET chapter, SET 5, SET 8, SET 10 and SET 11, and in the CAL chapter, CAL 1 to CAL 3, are largely new
and compare little with their sources.

**Trip planning is folded into the CAL chapter** (decided after the research, 2026-12-29; style guide, section 10, "Task
pages"): every task of it is done on the CAL pages, the time zone is owned by the SET chapter and the flight timer by the
NAV chapter. There is no page `operation/trip-planning`. The CAL chapter holds the procedures.

## CAL chapter (`pages/cal.mdx`)

Made from `pages/cal.mdx`, from the CAL-like parts of `pages/tri.mdx` (TRI 1, 3, 5) and from `operation/trip-planning.mdx`
("Planning a trip", "The calculators", "Finding the wind in flight"). Where the KLN 90B has the same calculator or the same
procedure, its sentences are the start; the alarm page is new.

| Section | Screens (`pages/cal/`) | Notes |
| --- | --- | --- |
| The CAL pages: calculators | – | the question-to-page table of Trip planning; what is kept while off and what is not. Good to know box: turning past CAL 4 and CAL 6 replaces what was entered on the page after it |
| CAL 1: distance, time and safe altitude of a trip; ### Planning between two waypoints, ### Planning from the present position, ### Planning along a flight plan | `cal-1`, `cal-1-present-position`, `cal-1-fpl` | the entry of an identifier and the creation of a user waypoint are Waypoints and the database's and User waypoints'; `ESA` is `/kln89/pages/alt/#minimum-safe-altitudes` |
| CAL 2: fuel of a trip | `cal-2` | its fuel flow and reserve fuel are its own, not those of the OTH pages |
| CAL 3: alarm and elapsed time; ### Setting the alarm, ### Timer Expired | `cal-3`, `cal-3-alarm`, `cal-3-timer-expired` (the MSG page) | the heading `Timer Expired` in the code form of the screen text; the flight timer is another thing: one sentence and `/kln89/pages/nav/#the-flight-timer` |
| CAL 4: pressure altitude | `cal-4`, `cal-4-mb` | its own baro setting, "altimeter setting" (word list) |
| CAL 5: density altitude | `cal-5`, `cal-5-cursor` | |
| CAL 6: true airspeed | `cal-6` | static air temperature on this unit |
| CAL 7: wind; ### Finding the wind in flight | `cal-7`, `cal-7-heading` | Availability box for the heading input |
| CAL 8: sunrise and sunset | `cal-8`, `cal-8-blank`, `cal-8-date-entry` | its own zone after starting from the system time zone, `/kln89/pages/set/#the-time-zone` |
| Where the CAL pages are used | – | |

## SET chapter (`pages/set.mdx`)

Made from `pages/set.mdx` and, for the time zone, from "The time zone" of `operation/trip-planning.mdx`. As in the KLN 90B
chapter, a section says what its page sets, shows the page and links the owner of the function. Only the time zone, the units
of measure, the bus voltage monitor and the minimum brightness are explained here in full.

| Section | Screens (`pages/set/`) | KLN 90B section; owner to link |
| --- | --- | --- |
| The SET pages: settings and entries | – | the same |
| SET 1: initial position | `set-1`, `set-1-latitude-entry` | the same; Power-on |
| SET 2: date, time and time zone | `set-2`, `set-2-date-entry`, `navigation/set-2-magvar` | the same; Power-on, Modes of operation `#magnetic-variation` |
| ### The time zone (`#the-time-zone`, linked by earlier pages) | `set-2-lcl` | Trip planning, "The time zone": the zone list, `LCL` and its offset, the pages that share the zone |
| SET 3: database update | `set-3`, `set-3-approve`, `set-3-loader-not-ready` | SET 0; Waypoints `#the-database` |
| SET 4: turn anticipation | `set-4`, `set-4-cursor` | SET 6; Sequencing |
| SET 5: default first character | `set-5` | new; Waypoints `#in-a-field-of-another-page` |
| SET 6: nearest airport criteria | `set-6`, `set-6-cursor` | SET 3; Nearest |
| SET 7: airspace alert | `set-7`, `set-7-disabled` | SET 8; Airspace and altitude alerting |
| SET 8: units of measure | `set-8`, `set-8-cursor` | SET 7, much wider; what each unit changes, in groups a pilot recognizes, not as a list of every field |
| SET 9: altitude alerting | `set-9-cursor`, `set-9-disabled` | SET 9; Availability box |
| SET 10: bus voltage monitor; ### Low Bus Voltage | `set-10`, `set-10-on`, `set-10-low-bus-voltage` (the MSG page) | new; the alert voltage and the delay depend on the installation; the text does not claim that the message comes with every charging failure |
| SET 11: minimum brightness | `set-11` | new; Controls and display `#the-front-panel` |
| SET 12: acquisition | `set-12` | SET 10 without the failures; Simulator only box; GPS reception and RAIM `#real-and-fast-acquisition` |

## Decisions

- The numbers of the SET and CAL pages differ from the KLN 90B's, so a screen id names another page there (`set-3` is the database
  update here). `cal-3`, `set-5` and `set-10` have no source and stay on the drift check's list "Not recorded".
- No screen of the KLN 89 says that the system time zone holds for every page that shows a time, because CAL 8 has its own. The
  KLN 90B manual said it too, against its own CAL chapter (CAL 6, CAL 7); corrected in both sites, a change for both.
- The clock of SET 2 stands still while the cursor is on the date or the time; the KLN 90B's runs on: a unit difference.

## Bugs

None filed (maintainer, 2026-12-29: the trainer showed the behavior as correct). Looked at with the review: CAL 4 and CAL 6 hand their results on when
they are only turned past; an alarm that cannot be removed; the waypoint of CAL 8 that <kbd>CLR</kbd> does not empty;
`Headwind` and `Tailwind` of CAL 7 as the groundspeed less the true airspeed.

## Changes to earlier pages (made)

- `pages/oth.mdx`: the links to Trip planning go to the CAL chapter; the zone sentence. `pages/fpl.mdx`, `navigation/set-2-magvar`,
  `pages/oth/oth-3-no-info`: the zone sentence. `unit/power-on.mdx`, `developers/panel-xml.mdx`: "default first character", "voltage alert".
- KLN 90B: `pages/set.mdx`, `pages/dt.mdx`, `pages/sta.mdx` and the zone fields of their screens.

## The pin 11e8729f (2027-01-01)

SET 10 has the section `#the-emergency-battery` with the screen `set-10-emergency-battery`, which has no source in the KLN 90B's manual.
