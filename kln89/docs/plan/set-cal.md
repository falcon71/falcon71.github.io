# Package set-cal (14)

The SET chapter; Trip planning and calculators; the CAL chapter. Needs receiver-oth, because nearly every SET page
is the setting of a function another page owns. Researcher and writers: Sonnet. Reviewer: Opus.
`kln90b/docs/plan/set.md` and `kln90b/docs/plan/trip-planning.md` say how the KLN 90B's pages are built.

| Page | Made from | What to check in the code (`vendor/kln89/kln89/src/`) |
| --- | --- | --- |
| SET chapter (`pages/set`) | `pages/set.mdx` | The pages have other numbers and partly other content (`pages/Set1Page.tsx` to `Set12Page.tsx`): each section of the KLN 90B chapter is taken to the page that has its setting. The system time zone is owned here, `#the-time-zone`, which the NAV and FPL chapters already link. **New pages:** the first character of an entry, the bus voltage monitor with its message (`data/BusMonitor.ts`), the minimum brightness. The units of measure are owned here (`pages/Set8Page.tsx`, `data/UnitFormat.ts`). The database update stops where the simulator cannot go on (`Set3Page.tsx`). The page of fictitious settings carries the Simulator only box |
| Trip planning and calculators (`operation/trip-planning`) | `operation/trip-planning.mdx`; `pages/tri.mdx` | Trip planning is done on two CAL pages, between waypoints or along a flight plan (`data/Trip.ts`, `pages/CalTripPage.tsx`); the KLN 90B page's sections on the safe altitude and the airspaces along a route go. The KLN 90B page's sections on the time zone and the flight timer are owned by the SET and NAV chapters here (`controls/selects/ZoneSelect.tsx`, `data/FlightTimer.ts`); what the page keeps of them is a sentence and the link |
| CAL chapter (`pages/cal`) | `pages/cal.mdx`; `pages/tri.mdx` | Other numbers and another set of calculators (`pages/CalTripPage.tsx`, `Cal3Page.tsx`, `CalAirPages.tsx`, `Cal7Page.tsx`, `Cal8Page.tsx`): a calculator the KLN 89 lacks goes, and the alarm with the elapsed time is new (`data/CalTimers.ts`). The survey did not settle which of the KLN 90B's calculators have a counterpart; the research does |

Whether Trip planning still earns an Operation page, with its tasks on one page type, is decided after the research
(style guide, section 10, "Task pages"). No earlier page depends on the answer: the time zone is owned by the SET
chapter and the flight timer by the NAV chapter (`kln89/docs/manual-plan.md`, "Topic ownership").

## Likely split

The SET chapter as a package of its own, as in the KLN 90B's plan.
