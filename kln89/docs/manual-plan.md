# Manual plan of the KLN 89

The index of the plan of the KLN 89 manual (`docs/coordinator-prompt.md`, "The plan" and "The KLN 89 manual"). Every
coordinator session of the KLN 89 reads this file; the detail of a package is in `kln89/docs/plan/<package>.md`. The
plan holds no fact and no text from a real manual. What it says about the unit comes from two surveys of the code
made in the planning session (2026-12-18) and is a pointer for researchers, not a source for writers: every fact is
checked in the code before it is written.

**Status of the plan:** written in the planning session of 2026-12-18 and approved by the maintainer the same day.

The KLN 89 manual is made from the KLN 90B manual (`docs/kln89-house-rules.md`, section 3). So this plan says for
every page which KLN 90B pages it is made from, and it repeats nothing of the KLN 90B's plan that holds unchanged:
where this file is silent on a topic, `kln90b/docs/manual-plan.md` is the plan, read for the KLN 89.

## Outline

The chapters and their order are the KLN 90B's (style guide, section 17). The page reference follows the page tree
of the KLN 89 (`vendor/kln89/kln89/src/pages/PageTrees.ts`), which has one outer knob and so one row of page types.
A slug is the path under `kln89/src/content/docs/`, linked as `/kln89/<slug>/`. "From" names the KLN 90B pages the
page is made from, by their slugs; "new" is a page with no counterpart.

| Chapter | Page | Slug | From | Package |
| --- | --- | --- | --- | --- |
| Getting started | Installation | `getting-started/installation` | the same | installation (waits for the release) |
| | Quickstart | `getting-started/quickstart` | the same | help-quickstart |
| | Tutorial flight 1 | `getting-started/tutorial-1` | the same | tutorial-1 |
| | Tutorial flight 2 | `getting-started/tutorial-2` | the same | tutorial-2 |
| The unit | Controls and display | `unit/controls-and-display` | the same | controls |
| | Keyboard mode | `unit/keyboard-mode` | the same | controls |
| | Power-on and initialization | `unit/power-on` | the same | power-on |
| Operation | Waypoints and the database | `operation/waypoints` | the same | waypoints |
| | User waypoints | `operation/user-waypoints` | the same | waypoints |
| | Nearest | `operation/nearest` | the same; `pages/oth` (the flight service and Center pages) | nearest-direct-to |
| | Direct-to | `operation/direct-to` | the same | nearest-direct-to |
| | Flight plans | `operation/flight-plans` | the same | flight-plans |
| | Modes of operation | `operation/modes-of-operation` | the same; `pages/mod` | navigation |
| | Sequencing and turn anticipation | `operation/sequencing` | the same | navigation |
| | SID and STAR procedures | `operation/departures-arrivals` | the same | sid-star |
| | DME arcs | `operation/dme-arcs` | the same | sid-star |
| | Non-precision approaches | `operation/approaches` | the same | approaches |
| | VNAV | `operation/vnav` | the same | vnav-alerts |
| | GPS reception and RAIM | `operation/gps-receiver` | the same | receiver-oth |
| | Inside the GPS simulation (optional reading) | `operation/gps-simulation` | the same, without its part on failures | receiver-oth |
| | Messages | `operation/messages` | the same | messages |
| | Airspace and altitude alerting | `operation/alerts` | the same | vnav-alerts |
| Page reference | APT | `pages/apt` | the same | waypoint-pages |
| | VOR, NDB, INT | `pages/vor`, `pages/ndb`, `pages/int` | the same | waypoint-pages |
| | USR | `pages/usr` | `pages/sup`; the user waypoint parts of `pages/apt`, `pages/vor`, `pages/ndb`, `pages/int` | waypoints |
| | ACT | `pages/act` | the same | waypoint-pages |
| | NAV | `pages/nav` | the same; `pages/dt` (the flight times) | nav-pages |
| | FPL | `pages/fpl` | the same; `pages/dt` (the figures beside a flight plan) | flight-plans |
| | CAL | `pages/cal` | the same; `pages/tri` and `operation/trip-planning` (trip planning) | set-cal |
| | SET | `pages/set` | the same; `operation/trip-planning` (the time zone) | set-cal |
| | OTH | `pages/oth` | the same; `pages/sta` | receiver-oth |
| | ALT (opened with the ALT button) | `pages/alt` | `operation/alerts` (the ALT page); `pages/nav` (the safe altitudes, the altitude and VNAV fields) | vnav-alerts |
| Reference lists | Message page messages | `lists/messages` | the same | messages |
| | Scratchpad messages (the unit shows its short messages in another place and form, so the page has its own name) | `lists/scratchpad-messages` | `lists/status-line-messages` | messages |
| | Glossary | `lists/glossary` | the same | every package adds entries; messages checks the page |
| Help | External hardware | `help/external-hardware` | the same | help-quickstart |
| | FAQ and troubleshooting | `help/faq` | the same | help-quickstart |
| | Known limitations | `help/known-limitations` | the same | help-quickstart |
| | Contact | `help/contact` | the same | help-quickstart |

**What is not carried over,** because the KLN 89 does not have it (survey, 2026-12-18; each package checks its own
part again): Simulated failures and the FLR chapter (house rules, section 6); the CTR and REF chapters with their
tasks in Flight plans; the MOD, D/T, TRI, STA and SUP chapters as chapters, whose functions are on other pages
(the "From" column); the pages that use the whole screen for navigation; the page of the operating time; the alert
of the height above an airport; airports, VORs, NDBs and intersections defined by the pilot.

**No page Trip planning and calculators** (decided by the package set-cal after its research, 2026-12-29; style guide,
section 10, "Task pages"): every task of the KLN 90B's page is done on the CAL pages here, so the CAL chapter holds the
procedures. The time zone is the SET chapter's and the flight timer the NAV chapter's.

**The ALT chapter.** ALT 1 and ALT 2 are numbered pages that only the ALT button opens. They get a chapter of the
page reference, after OTH (maintainer, 2026-12-18: the pages hold more than the KLN 90B's pages outside its page
tree), so that a page name in the text links somewhere and a pilot finds "ALT 2" in the sidebar. The KLN 90B's FLR
chapter is the precedent for a page type no knob reaches (`kln90b/docs/plan/failures.md`).

**Pages of the unit that are in no page type** have no chapter. Their screens and field explanations stand on the
page that owns their task, as in the KLN 90B manual:

| Page of the unit | Shown and explained on |
| --- | --- |
| The pages of the power-on sequence, the page for the fuel on board among them | Power-on and initialization |
| The Direct To page; the page that asks which use of a waypoint is meant | Direct-to |
| The Duplicate Waypoint page; the waypoint page shown for approval | Waypoints and the database |
| The pages that create a user waypoint, and the page that saves the present position | User waypoints |
| The menu of the NRST button and the pages of its choices that are no waypoint pages | Nearest |
| The waypoint type identification page, the make-room pages | Flight plans (for a procedure: SID and STAR procedures) |
| The steps of selecting a procedure or an approach | SID and STAR procedures, Non-precision approaches |
| The menu of the map | NAV chapter |
| The MSG page | Messages |

## Topic ownership

**The owners are the KLN 90B's** (`kln90b/docs/manual-plan.md`, "Topic ownership"), with the same anchors, wherever
the topic exists on the KLN 89 and this table does not say otherwise. The table below holds only what differs. The
session that writes an owner copies the KLN 90B's row here, corrected to what was written and with the anchors, so
that this table grows into the full one; **(planned)** marks an anchor as there.

| Topic | Owner | What other pages may say |
| --- | --- | --- |
| The front panel and the names of its controls | Controls and display, `#the-front-panel` | every other page uses the names and explains none |
| The screen: the status column and what each of its lines shows, the page divider, the annunciator bar, the prompts, where the scratchpad messages appear, what flashes | Controls and display, `#the-screen`, `#the-status-column`, `#what-flashes` | Quickstart: a few sentences; others: nothing |
| Selecting a page, the page tree, the `+`, the pages no knob reaches | Controls and display, `#selecting-a-page`, `#the-page-tree`, `#pages-with-a-plus-sign`, `#pages-that-no-knob-reaches` | a page no knob reaches says how it is left; nothing on the rule |
| The cursor and data entry | Controls and display, `#entering-data-with-the-cursor`, `#fields-the-knob-changes-directly`, `#entries-that-take-effect-with-ent`, `#questions-in-lists` | one sentence and the link |
| Cyclic fields (changed with <kbd>CLR</kbd>, `>` in front) | Controls and display, `#fields-that-clr-changes` | a page with such a field: its choices, one sentence and the link |
| The scan as a control | Controls and display, `#scanning` | Waypoints and the database: what the scan goes through |
| The power-on sequence and its pages; an aircraft loaded with the engine running | Power-on and initialization: `#turning-the-unit-on` (`#an-aircraft-loaded-with-the-engine-running`), `#the-power-on-page`, `#the-self-test-page`, `#the-pages-after-the-self-test` (`#the-initialization-page`, `#the-vfr-only-warning-page`, `#the-database-page`, `#the-fuel-on-board-page`), `#the-first-page` | Quickstart: what to press; Tutorial flight 1 walks through it and links |
| Initializing position, date and time (the task; the Initialization page, SET 1 and SET 2 are its pages); the first flight, whose search no entry shortens | Power-on and initialization, `#initializing-the-position-and-the-time` | SET chapter: the pages and fields; GPS reception and RAIM: the times, and the link |
| What the unit keeps while it is off, and what it forgets after more than five minutes off | Power-on and initialization, `#what-the-unit-keeps-while-it-is-off` | owners of the single items: their own item in one sentence and the link |
| Keyboard mode | Keyboard mode, `#entering-keyboard-mode`, `#the-keys`, `#leaving-keyboard-mode`, `#switching-keyboard-mode-on-and-off-with-hardware` | Quickstart and Controls and display: one sentence and the link |
| The brightness of the display | Controls and display, `#the-front-panel` | SET chapter: the page of its setting |
| The active waypoint and the active leg | Modes of operation, `#the-active-waypoint` (`#no-active-waypoint`) | every page that names it links at its first use |
| Leg and OBS mode: the OBS button, `No Act` `Wpt`, the selected course and how it is set, the course messages, changing between the modes, the mode annunciation, the CDI scale factor and changing it on NAV 1 | Modes of operation: `#leg-mode`, `#obs-mode` (`#selecting-leg-or-obs-mode` with `#no-act-wpt-in-the-status-column`, `#the-selected-course`), `#the-course-messages` (`#adj-nav-crs-to-nnn`, `#gps-course-is-nnn`, `#obs-waypoint--200nm`), `#changing-between-the-modes`, `#the-mode-annunciations`, `#the-cdi-scale-factor` | NAV chapter: the fields; Non-precision approaches: arming, activation, the scale along the approach; every page on which the mode annunciation is a stop of the cursor: nothing |
| Magnetic variation: `Auto` and the user-defined magnetic variation, the variation of an approach, the messages | Modes of operation, `#magnetic-variation` (`#entering-a-magnetic-variation`, `#flying-without-a-magnetic-variation`, `#magnetic-var-invalid`, `#user-defined-mag-var`, `#mag-var-for-published`) | SET chapter (SET 2): the field and the link; Non-precision approaches: one sentence and the link |
| Waypoint alerting, waypoint sequencing, turn anticipation (SET 4), the limits off the leg, fly-over waypoints | Sequencing and turn anticipation: `#waypoint-alerting` (`#the-waypoint-alert-annunciator`), `#waypoint-sequencing` (`#when-the-unit-does-not-sequence`), `#turn-anticipation` (`#where-turn-anticipation-begins`, `#far-off-the-leg`, `#turning-off-turn-anticipation`), `#fly-over-waypoints` | SET chapter: SET 4 as a page; FAQ: the question and the link; Flight plans: the waypoint type identification page; DME arcs: the turns at an arc |
| Flight plans: FPL 0 and the numbered ones, creating, editing, the limits, a full flight plan and the question to make room, the waypoint type identification page, activating and inverting, storing FPL 0, deleting, flying and editing the active flight plan | Flight plans: `#the-flight-plans-of-the-unit`, `#creating-a-flight-plan`, `#adding-a-waypoint` (`#adding-at-the-end`, `#inserting-in-front-of-a-waypoint`), `#deleting-a-waypoint`, `#a-full-flight-plan` (`#the-question-to-make-room`, `#fpl-is-full`), `#the-waypoint-type-identification-page`, `#activating-a-flight-plan` (`#activating-a-flight-plan-inverted`), `#storing-fpl-0`, `#deleting-a-flight-plan` (`#delete-fpl`), `#flying-the-active-flight-plan`, `#editing-the-active-flight-plan`, `#procedures-in-the-flight-plan` | FPL chapter: the page, its variants and fields, one sentence and the link per task |
| A route from the EFB and FPL 0 sent to the EFB | Flight plans: `#loading-a-route-from-the-efb`, `#sending-fpl-0-to-the-efb` | Tutorial flight 2: the steps; FAQ: the question and the link |
| The FPL page: the rows and how the list scrolls, the active leg symbol, the arrow in OBS mode and during a direct-to, the fence, the questions as page states | FPL chapter: `#the-fpl-pages-waypoints-in-a-list`, `#fpl-0-the-active-flight-plan` (`#the-active-leg-symbol`, `#procedure-headers`, `#fpl-0-during-a-direct-to-and-in-obs-mode`), `#fpl-1-to-fpl-25-numbered-flight-plans` (`#use-inverted`), `#the-cursor-on-an-fpl-page`, `#the-delete-questions` | Flight plans and Direct-to: link `#the-active-leg-symbol` instead of describing the marks |
| What a loaded SID or STAR does in FPL 0: which are offered, what is kept, loading, the transition rule and the copies of a waypoint with their two messages, where it goes, the header, the question to make room, changing, deleting, editing, flying | SID and STAR procedures: `#which-procedures-the-unit-offers`, `#what-the-unit-keeps-of-a-procedure`, `#loading-a-sid`, `#loading-a-star`, `#a-transition-must-be-selected` (`#xxxxx-deleted`, `#redundant-wpts-in-fpl`), `#where-the-procedure-goes-in-fpl-0`, `#the-procedure-in-fpl-0`, `#the-question-to-make-room-for-a-procedure`, `#changing-a-procedure`, `#deleting-a-procedure`, `#editing-the-waypoints-of-a-procedure`, `#flying-a-sid-or-a-star` (`#if-required-select-obs`) | Flight plans: one paragraph and the link; APT 7 and APT 8: one sentence and the link; Non-precision approaches: what differs for an approach |
| DME arcs: which legs become arcs, arcs of more than 180°, the DME arc waypoint (the fix that stays or the computed point), what the two waypoints of an arc refuse, moving it, flying the arc and its turns, `ARC` on NAV 4, OBS mode on an arc | DME arcs: `#arcs-in-a-procedure` (`#arcs-of-more-than-180`), `#the-dme-arc-waypoint` (`#the-name-of-a-dme-arc-waypoint`), `#moving-the-dme-arc-waypoint` (`#move-in-fpl-0`, `#no-intcpt`), `#flying-the-arc` (`#distance-time-and-bearing-on-the-arc`, `#nav-4-on-an-arc`, `#leaving-the-arc`), `#an-arc-in-obs-mode` | SID and STAR procedures, Non-precision approaches, APT 7 and APT 8: one sentence and the link; NAV, FPL and Sequencing: one clause each and the link |
| Which approaches the unit offers, loading an approach, arming and activation, the CDI scale factor along an approach, RAIM in an approach, the suffixes of approach waypoints, `Invald` `Add` and `Invald` `Del`, the missed approach, changing and deleting an approach | Non-precision approaches: `#which-approaches-the-unit-offers`, `#loading-an-approach` (`#an-approach-starts-only-at-an-iaf`, `#waypoints-that-fpl-0-holds-twice`, `#replacing-an-approach`, `#where-the-approach-goes-in-fpl-0`), `#the-approach-in-fpl-0` (`#invald-add-and-invald-del`), `#arming-the-approach` (`#press-alt-to-set-baro`, `#no-apr-in-fpl-in-the-status-column`, `#arm-gps-approach`), `#activating-the-approach`, `#the-cdi-scale-factor-along-the-approach`, `#raim-in-an-approach` (`#raim-not-available-apr-mode-inhibited`, `#press-gps-apr-for-nav`), `#flying-the-approach` (`#vectors-to-final`, `#course-reversals-and-holds-in-an-approach`, `#dme-arcs-in-an-approach`), `#the-missed-approach`, `#changing-or-deleting-an-approach` | APT 8: the page, the two rules and the links; Modes of operation: the modes in one paragraph and the link; GPS reception and RAIM: the messages in one sentence and the link; Direct-to: `Used as:` |
| The figures beside the waypoints of a flight plan (distance, times, desired track): the column, its choices and how it is changed, dashes and blank rows | FPL chapter, `#the-column-beside-the-waypoints` (`#changing-the-column`, `#distance-and-estimated-time-en-route`, `#estimated-time-of-arrival`, `#desired-track`, `#dashes-and-blank-rows`) | Flight plans: in use, with the link |
| The flight times and the flight timer with its rule | NAV chapter: `#nav-3-flight-times`, `#the-flight-timer` | CAL chapter (CAL 3): one sentence and the link |
| The map: what it draws, the range scale and `AUTO`, the pop-up menu, the map orientation, the SUA, VOR and APT selections, decluttering, the scanning window, the bottom field of its status column, why the knobs pass over NAV 4 | NAV chapter: `#nav-4-the-map` (`#what-nav-4-draws`, `#the-status-column-of-nav-4`, `#the-range-scale-and-auto`, `#the-pop-up-menu`, `#the-map-orientation`, `#the-map-is-blank-in-actual-track-up`, `#the-sua-vor-and-apt-selections`, `#decluttering`, `#the-scanning-window`) | DME arcs: `#nav-4-on-an-arc`, the arc on the map; Direct-to: the default waypoint; Controls and display: one sentence each and the link |
| NAV 1 and its variants; the present position and the reference waypoint of NAV 2 | NAV chapter: `#nav-1-the-navigation-situation` (`#the-lines-that-clr-changes`, `#nav-1-after-a-direct-to`, `#nav-1-in-obs-mode`, `#nav-1-without-an-active-waypoint`, `#nav-1-without-a-position`, `#nav-1-in-the-approach-modes`), `#nav-2-the-present-position` (`#another-reference-waypoint`) | the owners of the modes, VNAV and User waypoints link there |
| The system time zone: the list of zones, `LCL` and its offset, the pages that share it | SET chapter, `#the-time-zone`, in the section of SET 2 | a page that shows the zone names it and links; none says that it holds for every page that shows a time (CAL 8 has its own) |
| The nearest lists: the menu of the NRST button, what each list holds, the renewal, the nearest airport criteria, `No` `Nrst`; the nearest special use airspaces, flight service stations and Center frequencies with their pages SUA 1, SUA 2, FSS 1 and CTR | Nearest: `#the-nearest-lists`, `#showing-a-nearest-list` (`#scanning-into-a-nearest-list`, `#the-page-keeps-its-waypoint`, `#the-cursor-on-the-rank`, `#leaving-a-nearest-list`), `#no-airport-in-the-nearest-list`, `#setting-the-nearest-airport-criteria`, `#flying-to-a-nearest-waypoint`, `#the-nearest-airspaces-flight-service-stations-and-center` (`#sua-1-and-sua-2-nearest-special-use-airspaces`, `#fss-1-flight-service-stations`, `#ctr-the-center-at-your-position`) | OTH chapter: nothing; waypoint chapters: the nearest variant of their page; SET chapter: SET 6 as a page and the link |
| Direct-to: the Direct To page, the default waypoint, leaving the page, recentering, canceling, `Used as:`, direct-to in OBS mode and its course message | Direct-to: `#flying-direct-to-a-waypoint` (`#what-the-unit-does`), `#the-default-waypoint`, `#leaving-the-direct-to-page`, `#flying-direct-to-a-waypoint-of-the-flight-plan` (`#used-as-a-waypoint-of-the-approach-that-fpl-0-holds-more-than-once`), `#recentering-the-d-bar`, `#canceling-a-direct-to`, `#flying-a-direct-to-in-obs-mode` (`#crs-nnn-in-the-status-column`) | Flight plans: one paragraph and the link; Non-precision approaches: `Used as:` in one sentence and the link; Controls and display: one sentence on leaving the page and the link |
| Minimum safe altitudes (`MSA`, `ESA`): the sectors, the 5 NM around the position and the path, the path of `ESA` | ALT chapter, `#minimum-safe-altitudes` | Modes of operation: `ESA` in OBS mode in one clause; CAL chapter links |
| The ALT button and how the ALT pages open, change and close; the fields of ALT 1 and ALT 2 | ALT chapter: `#opening-the-alt-pages`, `#alt-1-baro-setting-and-minimum-safe-altitudes`, `#alt-2-altitude-and-vnav` (`#alt-2-without-an-altitude-input`) | Controls and display: a row of the front panel and one sentence; VNAV and Airspace and altitude alerting: the presses as steps |
| The baro setting; altitude alerting (the alert, the warn altitude and the volume on SET 9, the tones, the annunciator) | Airspace and altitude alerting: `#the-baro-setting`, `#altitude-alerting` (`#the-aural-alarm`, `#the-altitude-deviation-alert`) | ALT chapter: the fields; SET chapter: SET 8 and SET 9 as pages and the link; Power-on: the field of the Self Test page |
| The airspace alert (SET 7): which airspace, the look-ahead, the vertical buffer, the two messages | Airspace and altitude alerting, `#the-airspace-alert` (`#airspace-alert`, `#inside-sua`) | SET chapter: SET 7 as a page and the link; Nearest: one sentence and the link; Message page messages: the entries |
| VNAV | VNAV: `#what-vnav-does`, `#setting-up-a-descent-or-a-climb` (`#vnav-without-an-altitude-input`), `#starting-vnav` (`#the-vertical-speed-stays-at-0000`), `#flying-the-vertical-path` (`#vnv-alert`), `#the-vertical-speed`, `#which-waypoint-vnav-can-use`, `#when-vnav-ends` | ALT chapter: the fields; NAV chapter: the line of NAV 1 in one sentence and the link |
| Waypoint pages in general: the waypoint types, entering an identifier, the scan through the database, duplicate identifiers, the waypoint page shown for approval, the ACT pages as a concept | Waypoints and the database: `#the-database`, `#entering-an-identifier` (`#on-a-waypoint-page`, `#in-a-field-of-another-page`), `#scanning-through-the-database`, `#duplicate-identifiers` (`#choosing-between-duplicate-identifiers`, `#dup-ident`), `#approving-the-waypoint-page`, `#the-act-pages`, `#changing-the-data-of-a-database-waypoint` | waypoint chapters: one sentence, the link, then what is specific |
| The database: cycle, expiry, the messages about it | Waypoints and the database, `#the-database` (`#data-base-outdated`, `#recycle-power-to-use`, `#d-base-expire`) | Power-on: the Database page; APT chapter: `D Base` / `Expire` in one sentence and the link |
| User waypoints: creating, saving the present position (from NAV 2), the limit, editing, deleting (on OTH 4), the waypoints the unit makes for a route from the EFB | User waypoints: `#creating-a-user-waypoint` (`#creating-a-waypoint-on-the-usr-pages`, `#creating-a-waypoint-from-a-reference-waypoint`, `#creating-a-waypoint-from-the-direct-to-page-or-a-flight-plan`), `#saving-the-present-position`, `#usr-db-full`, `#editing-a-user-waypoint`, `#deleting-a-user-waypoint`, `#waypoints-the-unit-creates-by-itself`, `#keeping-user-waypoints` | USR chapter: the pages and fields, and `#no-user-waypoints-stored`; NAV and OTH chapters: their pages, and the link |
| The reference waypoint of INT 2 and USR 2: the nearest VOR, another reference, how long it holds | INT chapter, `#the-reference-waypoint` | USR chapter and User waypoints: one sentence and the link |
| The ACT pages in detail: the top line (number in FPL 0, the value per waypoint type, the letters `A`, `I`, `T`, `U`), which pages exist per waypoint type, the scan through FPL 0, `No Active` `Waypoint` | ACT chapter: `#which-pages-the-active-waypoint-has`, `#scanning-through-fpl-0`, `#a-direct-to-waypoint-outside-the-flight-plan`, `#no-active-waypoint` | Waypoints and the database: the concept in a few sentences; APT chapter: one sentence and the link |
| Selecting a procedure on APT 7 and APT 8: the lists, the steps as pages, the questions as pages, `D Base` / `Expire` there | APT chapter: `#apt-7-sid-and-star-procedures` (`#selecting-a-sid-or-a-star`, `#questions-before-the-load`), `#apt-8-approaches` (`#selecting-an-approach`, `#questions-before-loading-an-approach`) | SID and STAR procedures, Non-precision approaches: the procedures, what goes into FPL 0 and the links |
| Waypoint remarks: the lines, the limit, the full list | APT chapter, `#apt-6-airport-remarks` | USR chapter, `#usr-3-waypoint-remarks`: one sentence and the link; OTH chapter: the list as a page |
| The units of measure | SET chapter, `#set-8-units-of-measure` | every other page shows its values in the default units and says nothing; a field explanation may name the setting once |
| The first character of an identifier entry | Waypoints and the database, `#in-a-field-of-another-page` | SET chapter, `#set-5-default-first-character`: the page |
| The GPS states, acquisition and its times, NAV ready as a state, losing the position, real and fast acquisition, the altitude input, the estimated position error, RAIM, its prediction as a task, the receiver's messages | GPS reception and RAIM: `#acquiring-satellites`, `#the-gps-states` (`#losing-the-position-in-flight`), `#real-and-fast-acquisition`, `#the-altitude-input`, `#the-estimated-position-error`, `#raim`, `#predicting-raim`, `#messages-of-the-receiver`, `#checking-the-receiver-in-flight` | OTH chapter: the pages and fields; SET chapter: SET 12 as a page and the link; Non-precision approaches: RAIM in an approach; Message page messages: the entries |
| The receiver's pages: OTH 1, OTH 2 with deselecting a satellite, OTH 3 (the default destination and ETA, the intervals, the forgotten entries), the software status | OTH chapter: `#oth-1-gps-state-and-estimated-position-error` (`#while-the-unit-has-no-position`), `#oth-2-satellites` (`#deselecting-a-satellite`), `#oth-3-raim-prediction` (`#calculating`, `#without-a-destination-or-an-eta`, `#more-than-one-interval`, `#what-the-result-means-for-an-approach`), `#oth-6-software-status` | GPS reception and RAIM: the procedures and the links |
| The model of the receiver in the simulation | Inside the GPS simulation (optional reading) | GPS reception and RAIM: one link; every other page: nothing |
| Fuel and air data: which OTH pages a unit has and their numbers, entering the fuel on board, the fuel reserve, the destination waypoint of the fuel figures, the wind and the heading input | OTH chapter: `#the-oth-pages-which-pages-your-unit-has`, `#oth-7-fuel-on-board-and-fuel-required` (`#entering-the-fuel-on-board`, `#setting-the-fuel-reserve`), `#oth-8-endurance-and-range`, `#oth-9-fuel-flow`, `#oth-10-fuel-used`, `#oth-11-true-airspeed-and-wind`, `#oth-12-temperatures-and-altitudes`, `#the-air-data-pages-without-a-fuel-management-system` | Power-on: the Fuel on Board page; CAL chapter: its own fuel entries |
| Trip planning between waypoints, from the present position and along a flight plan; the fuel of a trip | CAL chapter: `#cal-1-distance-time-and-safe-altitude-of-a-trip` (`#planning-between-two-waypoints`, `#planning-from-the-present-position`, `#planning-along-a-flight-plan`), `#cal-2-fuel-of-a-trip` | OTH chapter: its own fuel figures, one sentence and the link |
| The calculators: which page answers which question, what they share and what turning past CAL 4 and CAL 6 replaces, finding the wind; CAL 8's own time zone | CAL chapter: `#the-cal-pages-calculators`, `#cal-7-wind` (`#finding-the-wind-in-flight`), `#cal-8-sunrise-and-sunset` | OTH chapter: OTH 11 links the wind; SET chapter: CAL 8's zone in one sentence and the link |
| The alarm, its message, the elapsed time | CAL chapter: `#cal-3-alarm-and-elapsed-time` (`#setting-the-alarm`, `#timer-expired`) | Message page messages: the entry |
| The bus voltage monitor and its message | SET chapter: `#set-10-bus-voltage-monitor`, `#low-bus-voltage` | Message page messages: the entry |
| What the unit is approved for and what depends on it | the page that owns each feature, in its Availability box | no list of installation options anywhere |
| The message prompt, the MSG page and how it closes, one-time and lasting messages, messages after a power-on; scratchpad messages: how they appear and how long; the message annunciator | Messages: `#the-message-prompt`, `#reading-the-messages`, `#messages-that-stay-while-their-cause-lasts`, `#messages-after-a-power-on`, `#scratchpad-messages`, `#the-remote-mounted-annunciators` | Controls and display: where they stand on the screen, one sentence and the link; others: "a scratchpad message", without the seconds |
| Hardware events and their setup, the download files, the readable names the files give the events | External hardware: `#the-events`, `#spadnext`, `#fsuipc` | Keyboard mode: its toggle, with the link; developer page Controls: each event as a section |
| The text of each message with its meaning and what to do | Message page messages, Scratchpad messages: one heading per message | the page that owns the cause explains it at length; the entry links there |

## Example pages

The examples of each kind are the approved pages of the KLN 90B manual (`kln90b/docs/manual-plan.md`, "Example
pages"), and for a page made from one of them the source page itself is the example. One thing they cannot show is
how a screen of the KLN 89 and its fields are described: the first approved chapter of the page reference of the
KLN 89 becomes the example for that and is named here.

| Kind | Example |
| --- | --- |
| A screen of the KLN 89 with its field explanations | the APT chapter, `pages/apt.mdx` (approved 2026-12-28) |
| A developer page made from the KLN 90B's | panel.xml, `developers/panel-xml.mdx` (approved 2026-12-27) |

## Packages

In the order they are worked. The developer section comes first (maintainer, 2026-12-18: an aircraft developer is
integrating the unit). After it the order is the KLN 90B's, "owners before the pages that link to them".

| # | Package | Pages | Status |
| --- | --- | --- | --- |
| D1 | dev-tooling | no page: the generators of the lists for the KLN 89's code, the name check, the empty chapter, the drift check | done |
| D2 | dev-setup | Adding the unit to an aircraft; Differences from the KLN 90B | done (2026-12-26) |
| D3 | dev-lists | panel.xml; Controls; Variables | done (2026-12-27) |
| D4 | dev-outputs | CDI/HSI; RMI; Autopilot; External annunciators | done (2026-12-27) |
| D5 | dev-features | Flight plan; Altitude alert sound; Hot swapping; Package detection; the seam check of the section | done (2026-12-27) |
| 1 | site | no page: what the pilot's manual needs of the site before its first page | done (2026-12-27) |
| 2 | controls | Controls and display; Keyboard mode | done (2026-12-27) |
| 3 | power-on | Power-on and initialization | done (2026-12-27) |
| 4 | waypoints | Waypoints and the database; User waypoints; USR chapter | done (2026-12-28) |
| 5 | waypoint-pages | APT, VOR, NDB, INT and ACT chapters | done (2026-12-28) |
| 6 | nearest-direct-to | Nearest; Direct-to | done (2026-12-28) |
| 7 | navigation | Modes of operation; Sequencing and turn anticipation | done (2026-12-28) |
| 8 | nav-pages | NAV chapter | done (2026-12-28) |
| 9 | flight-plans | Flight plans; FPL chapter | done (2026-12-28) |
| 10 | sid-star | SID and STAR procedures; DME arcs | done (2026-12-28) |
| 11 | approaches | Non-precision approaches | done (2026-12-28) |
| 12 | vnav-alerts | VNAV; Airspace and altitude alerting; ALT chapter | done (2026-12-29) |
| 13 | receiver-oth | GPS reception and RAIM; Inside the GPS simulation; OTH chapter | done (2026-12-29) |
| 14 | set-cal | SET chapter; CAL chapter with trip planning | done (2026-12-29) |
| 15 | messages | Messages; Message page messages; Scratchpad messages; the Glossary page | done (2026-12-29) |
| 16 | help-quickstart | Quickstart; External hardware; FAQ and troubleshooting; Known limitations; Contact | done (2026-12-29) |
| 17 | tutorial-1 | Tutorial flight 1 | done (2026-12-29) |
| 18 | tutorial-2 | Tutorial flight 2 | in review (2026-12-29) |
| – | dev-identity | the developer section and the pages of the pilot's manual that give borrowed names, brought to the unit's own names; Bundling the unit with your aircraft | blocked: waits for the unit's own names; to be worked before the final pass |
| – | final pass | the whole manual, and a reconciliation of every pair of the derivation record | not started |
| – | installation | Installation; the download on the home page | blocked: waits for the release of the unit |

### Why the packages are this size

A package of the KLN 90B manual was sized by four costs: the research in the code, the writing, the screens with
their field explanations, and the review with the maintainer's reading at the end. Making a page from an approved
one changes them unequally.

- **The writing gets much cheaper.** The structure, the voice and most sentences are there.
- **The research gets cheaper, but does not go away.** It no longer builds a picture of the unit from nothing; it
  checks a finite list of statements. Every one of them must still be found in the KLN 89's code.
- **The screens cost what they cost before.** Every screen is new: another display, other steps to reach the
  state, every field located again. Their explanations are adapted, which helps a little.
- **The review gets no cheaper, and a part of it gets harder.** A sentence that was carried over reads as true.
  The reviewer has to check each one against the KLN 89's code all the same, and that is the check this method
  depends on.
- **The maintainer's reading gets cheaper,** because it is the difference to a page that was already approved
  (`npm run drift`).

So the packages are larger than the KLN 90B's where both units run the same code of the shared core and the page is
mostly carried over, and they keep the KLN 90B's size where the KLN 89 is its own unit:

- **Merged:** the waypoint chapters with APT (two packages of the KLN 90B); Flight plans with the figures of the
  D/T pages (two); the receiver with the OTH chapter (two); SET with trip planning and the calculators (two); Help
  with the Quickstart; Tutorial flight 2 in one piece (two); the last two developer packages.
- **Kept at the KLN 90B's size:** Controls and display, Power-on, the NAV chapter with the map, VNAV and the ALT
  pages, which are written largely anew; and the pages where a mistake is costly, Modes of operation, Sequencing,
  the procedures and the approaches, which stay small enough for a reviewer to check sentence by sentence.

That makes about a quarter fewer sessions than the KLN 90B manual took. **The package controls is the
measure:** it is the first of the pilot's manual, it is mostly new, and it shows what a session holds. After it the
coordinator proposes to the maintainer to merge or to split what follows; a package that proves too large is split
by its session, as always, and the package files name the likely splits.

## Aircraft developer section

The section of `docs/developer-style-guide.md` and of the house rules, section 7, planned from the survey of the
interface code at the pin (2026-12-18). Its pages are in `kln89/src/content/docs/developers/`, a sidebar group
"Aircraft developers" after Help, with the hidden overview `developers/index.mdx`.

### Outline

| Page | Slug | From | Package |
| --- | --- | --- | --- |
| Adding the unit to an aircraft | `developers/adding-the-unit` | the same | dev-setup |
| panel.xml | `developers/panel-xml` | the same | dev-lists |
| Controls | `developers/controls` | the same | dev-lists |
| Variables | `developers/variables` | the same | dev-lists |
| CDI/HSI | `developers/cdi-hsi` | the same | dev-outputs |
| RMI | `developers/rmi` | the same | dev-outputs |
| Autopilot | `developers/autopilot` | the same | dev-outputs |
| External annunciators | `developers/external-annunciators` | the same | dev-outputs |
| Flight plan | `developers/flight-plan` | the same | dev-features |
| Altitude alert sound | `developers/altitude-alert-sound` | the same | dev-features |
| Hot swapping | `developers/hot-swapping` | the same | dev-features |
| Package detection | `developers/package-detection` | the same | dev-features |
| Bundling the unit with your aircraft | `developers/bundling` | the same | dev-identity (blocked) |
| Differences from the KLN 90B | `developers/differences` | new | dev-setup |

The sidebar keeps this order: the setup, the reference pages, the topic pages, and the differences last.

**The order of the work is not the order of the sidebar.** The developer who is integrating the unit knows the
KLN 90B's integration, so the two pages written first are the ones such a developer needs: how the unit is added, and
what differs. The reference pages follow, then the topic pages.

These pages of the KLN 90B's section have no counterpart (survey, 2026-12-18): **Failures**, because the KLN 89 has
none, and **3D models**, a page of links, for which the survey found nothing to link.

**Bundling the unit with your aircraft is written later** (maintainer, 2026-12-18). With the names it borrows, the
unit reads its files from a path fixed in its code and has no key to move it, and an aircraft cannot tell which of
the two packages is installed. The page is written once the KLN 89 has its own identity, by the package
dev-identity, which the maintainer expects between the packages of this plan and before the final pass. Until then
no page speaks of bundling, and Package detection says what the detection can and cannot tell.

### Topic ownership

The KLN 90B's table holds (`kln90b/docs/manual-plan.md`, "Aircraft developer section"), read for the KLN 89. What
differs:

| Topic | Owner | What other pages say |
| --- | --- | --- |
| That the unit answers to names of the KLN 90B, and what follows for an aircraft: the entry in panel.cfg, the instrument's name in panel.xml, that only one of the two packages can be installed | Adding the unit to an aircraft, `#names-shared-with-the-kln-90b` | every page gives the names as they are; Differences: one row and the link |
| That the interface may change until the first release | the overview, in its caution box | nothing |
| The selected course: the input (`Input.ObsSource`), and that the unit does not move the course pointer | CDI/HSI (`#course-input`, `#course`; the KLN 90B's `#course-input-and-output` has no counterpart) | Differences: one row and the link |
| The output for a flight control system (`L:KLN90B_FcsLocEng`) | Autopilot, `#flight-control-system` | Variables: its entry; Differences: one row and the link |
| Everything that differs from the KLN 90B, as a list | Differences from the KLN 90B | each row links the page that has the detail; no other page compares |
| The key, event or variable that only one unit has, as a name | Differences from the KLN 90B, in lists computed from the generated lists of both sites | the reference pages list what the KLN 89 has |
| What the KLN 89 does with a key or an event of the KLN 90B that it does not know | Differences from the KLN 90B | panel.xml and Controls: nothing |

### Packages

The package files are `kln89/docs/plan/dev-*.md`. Each page package makes its pages from the KLN 90B's and records
them (house rules, section 3).

**The two sites are pinned to different commits, and the developer section shows it most.** At the planning
session the KLN 90B on the KLN 89's branch already has keys and a variable that the released KLN 90B, which its site
documents, does not have. "Differences from the KLN 90B" compares with the KLN 90B as its site documents it; its
computed lists therefore change by themselves when either pin moves, and the page is looked at after every pin move
of either unit (house rules, section 3, "Two pins").

## Open questions for the maintainer

None. Answered on 2026-12-18 and entered where they belong: the tutorial flights keep the KLN 90B's routes and
Known limitations its rules (house rules, section 6); the ALT pages have a chapter (above); the version history of
the developer pages starts once version 1.0 has been released, and the KLN 90B site gets its page "Differences from
the KLN 89" at some point after that release (house rules, section 7); bundling is the package dev-identity.

## Site and generator notes

Not manual text; for the maintainer or a session that works on the site.

**For every package that adds a page** (from the package site):

- **The sidebar.** The pages of The unit, Operation, Page reference and Reference lists enter it by themselves, in the order
  of `sidebar.order` in their front matter; a copied KLN 90B page brings the KLN 90B's number, which is wrong in the page
  reference, so set it to the order of the outline. The pages of Getting started and Help are added by hand to
  `kln89/astro.config.mjs`.
- **"The VOR page" does not link** on the KLN 89 and prints no warning, because every page has a number. A sentence copied from
  the KLN 90B with "the VOR page", "the NDB page", "the INT page" or "the ACT page" says "VOR 1" or "the VOR pages".
- **SUA 1, SUA 2, FSS 1, CTR, DIR and SAV** show in the status column but are in no chapter. They stay plain text without a
  warning; the text links the Operation page that explains them.
- **The first drawing** makes the folder `kln89/src/components/drawings/`; the drift check already covers it.
- **The glossary is empty** until a page takes its first entry from the KLN 90B's.

**Open:**

- The type check of both generators (`tsc -p generator --noEmit`) reports two errors in `shared/site/lib/sidebarCheck.ts`,
  because the generator does not find the module of Starlight that it imports (since 96d11d5; the builds are not affected).

- The KLN 90B site's extraction of the developer lists will stop at the KLN 90B's next pin move, on forms of the
  code that the KLN 89's branch already has (`kln89/docs/plan/dev-tooling.md`).
