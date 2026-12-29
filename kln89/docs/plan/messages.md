# Package messages (15)

Messages; Message page messages; Scratchpad messages; the Glossary page. Needs set-cal, so that every message has
the page that explains its cause. Researcher and writers: Sonnet. Reviewer: Opus. `kln90b/docs/plan/messages.md`
says how the KLN 90B's pages are built.

| Page | Made from | What to check in the code |
| --- | --- | --- |
| Messages (`operation/messages`) | `operation/messages.mdx` | The handler is the core's (`vendor/kln89/klncore/src/data/MessageHandler.ts`); the page and the prompt are the unit's (`vendor/kln89/kln89/src/pages/MessagePage.tsx`, `vendor/kln89/kln89/src/controls/StatusColumn.tsx`). `#scratchpad-messages` takes the place of the KLN 90B page's section on the status line messages. The annunciators the unit drives are fewer |
| Message page messages (`lists/messages`) | `lists/messages.mdx` | Every text is the unit's own, in its own spelling; none is carried over. An entry whose message both units have keeps the meaning and what to do, checked. The texts are spread over the code: the survey lists `vendor/kln89/kln89/src/KLN89BCore.ts`, `kln89/src/data/` (`ModeMessages.ts`, `CourseMessage.ts`, `VnavAlert.ts`, `CalTimers.ts`, `BusMonitor.ts`, `RecycleMessage.ts`, `ProcedureLoad.ts`), `vendor/kln89/kln89/src/settings/KLN89BUserFlightplans.ts` and the core's message classes. The messages that only a failure raises do not exist |
| Scratchpad messages (`lists/scratchpad-messages`) | `lists/status-line-messages.mdx` | The texts and where each is raised: `vendor/kln89/kln89/src/controls/StatusColumn.tsx`, `FlightplanList.tsx`, `controls/selects/WaypointSelector.tsx`, `vendor/kln89/kln89/src/data/UserWaypointCreation.ts`, and single pages |
| Glossary (`lists/glossary`) | `lists/glossary.mdx` | The page over `kln89/src/data/glossary.ts`; this package checks the entries the earlier packages added against the KLN 90B's and against their use |

## Sections (as written, 2026-12-29)

### Messages (`operation/messages.mdx`)

| Section | Screens | What differs from the KLN 90B page |
| --- | --- | --- |
| Summary; `#the-message-prompt` | `messages/msg-prompt` (its third line) | a sign of two cells in the third line of the status column, named in words. That it hides the enter prompt is said on Controls and display alone |
| `#reading-the-messages` | `messages/msg-page` | full screen without status column and prompt, only the annunciator bar; `*` before each message; four lines; `No Message`; what <kbd>MSG</kbd> closes beneath; <kbd>OBS</kbd> and <kbd>NRST</kbd> close it too; <kbd>ENT</kbd> does nothing. No section on the nearest airport |
| `#messages-that-stay-while-their-cause-lasts` | – | the same |
| `#messages-after-a-power-on` | – | no failure messages |
| `#scratchpad-messages` | `display/scratchpad-invalid-entry` (of Controls and display) | in place of "Status line messages"; owns the 5 seconds. No entry on the message page, no prompt, no annunciator |
| `#the-remote-mounted-annunciators` | – | the altitude alert annunciator is new; no failures |
| Where to go next | – | the same |

### Message page messages (`lists/messages.mdx`), Scratchpad messages (`lists/scratchpad-messages.mdx`)

One `##` heading per message, alphabetical, in the KLN 90B's form: the first line in code formatting, and the second as a code span of
its own where two messages share the first. A scratchpad message is headed with both its lines, each a code span (`#usr-db-full`).
`User Data Base Lost` is explained by its entry alone; no page owns it. `Data base Error:Publ` advises to load the flight again: the data is
loaded with the aircraft, and a power-on with the knob makes the self test pass while the flight plans stay empty.

### Glossary

Audited: every entry is used, and every wording that differs from the KLN 90B's has its reason in the unit. The page needed no change.

## Changes to earlier pages (made)

- `operation/waypoints.mdx`: a waypoint that left the database is reported when the aircraft is loaded, not at every power-on;
  `Recycle Power to Use` comes once for each such change. `operation/flight-plans.mdx`: "one message per identifier" removed (an
  identifier dropped twice gives two messages). `screens/power-on/self-test`: what to do after `Fail`.
- **KLN 90B, changes for both:** the same sentences of `operation/waypoints.mdx`, `operation/flight-plans.mdx` and `lists/messages.mdx`
  (`WAYPOINT xxxxx DELETED`); `operation/messages.mdx`: a lasting message comes back after a power-on usually unread, not as you left it.

## Marks and bugs

- `kln90b#668` on Messages (the cursor beneath the MSG page), `kln90b#681` on `RAIM Not Available` `Cross Check Position`, `kln90b#654` on
  `No` `Nrst`; the mark of issue 603 on `Invald` `Del` and `No` `Intcpt`.
- `kln90b#695` (filed 2026-12-29, both units): `Press ALT To Set Baro` stays listed after the approach was disarmed or deleted, until an ALT
  page is shown, and a new arming meanwhile does not make it flash again. A trainer check in another session decides whether it is a bug;
  if the real unit does the same, the comments go. Marked on Non-precision approaches and in the list entry of both manuals.
