# Package tutorial-1 (17)

Tutorial flight 1. Needs every package before it. Researcher, writer and reviewer: Opus.
`kln90b/docs/plan/tutorial-1.md` says how the KLN 90B's page is built, and the style guide's section 17 holds in
full.

## Tutorial flight 1 (`getting-started/tutorial-1`)

Made from `kln90b/src/content/docs/getting-started/tutorial-1.mdx`. The route, the lesson (basic operation and
direct-to, no flight plan), the phases, the charts to look up and the altitudes carry over
(house rules, section 6: the route is the KLN 90B's). Every step and every screen is the KLN 89's: another
power-on sequence, other controls, other pages for the same information.

- Each phase of the KLN 90B page is kept; each step is rewritten for the unit and tried on the generator.
- Where the KLN 90B page teaches a page that uses the whole screen, the tutorial teaches the map page instead.
- The requirement on the aircraft and the note on which navigation data the flight was checked with are checked
  anew.
- The maintainer flies the tutorial in the simulator before it is published.

## Sections as written (2026-12-29)

The headings and anchors are the KLN 90B's; the tutorial owns no topic. The screens are in `kln89/screens/tutorial-1/`, the shared steps in
`kln89/screens/shared/tut1.ts`; the page also shows `power-on/self-test`, `power-on/database-page` and `pages/nav/nav-1-no-wpt`. All screens could be
staged. En route they stand at 40 NM from KFHR, 110 kt, with the airspace alert off except where it is the subject.

- **`#what-you-need`**: no link to where an aircraft is found, because Installation does not exist yet (note in `installation.md`).
- **`#turning-the-unit-on-at-friday-harbor`**: one press of ENT per page; the Good to know box is `FLAG` on the first NAV 1; the pilot turns to NAV 2 for the
  position.
- **`#looking-up-friday-harbor`**: APT 1 and APT 5. No way back to APT 1, because every APT page offers its airport to the Direct To page.
- **`#flying-direct-to-tacoma-narrows`**: `nav-1-start` is taken before the course is set, so the desired track flashes as the pilot sees it; both course
  messages.
- **`#en-route`**: the Whidbey Island Class C, NAV 1, NAV 2, ALT 1 (with the marks for issues 196 and 597), NAV 4 with its pop-up menu and `AUTO`;
  `#the-airspace-alert-for-the-seattle-class-b`; `#the-nearest-airport` with the NRST button.
- **`#arriving-at-tacoma-narrows`**, **`#where-to-go-next`** (links Tutorial flight 2 ahead of its package).

The cell "Checked with" names only the data of the screens until the maintainer has flown the page.

## Changes to earlier pages (changes for both, in the KLN 90B's Tutorial flight 1)

The switch between NAV and GPS; the airport of the APT pages is no longer said to be kept while the unit is off, because after this flight the unit comes
on with KTIW; the prohibited area P-51; the alert for the Whidbey Island Class C; `INSIDE SPC USE AIRSPACE` replaces the alert and is not added to it.

## For the maintainer's flight in the simulator

What the generator cannot show:

1. The needle of the CDI or HSI: it moves in the self test and follows the D-bar in flight; which of the two course messages comes.
2. `DTK` flashes after the direct-to until the course is set to 151°.
3. The message prompt near Whidbey Island at about 4,500 ft or less, and the name of the area.
4. P-51 at Bangor (from the FAA's data; it is not in the extract, so no screen shows it): whether the simulator has it. If it has, an airspace alert for it
   comes at about 3,000 ft or less, before the one for Seattle, and the page does not mention that message.
5. The alert for the Seattle Class B about halfway, then `Inside SUA`, and the names the simulator gives.
6. `MSA` and `ESA` 5,800 ft at 40 NM, 8,800 ft before.
7. The frequencies of KFHR and KTIW, and `ACT+5` with its second page.
8. After power-off and power-on: APT 5 of KTIW.
9. The navigation data and the AIRAC cycle, for the cell "Checked with".
