# Package tutorial-2 (18)

Tutorial flight 2 (`getting-started/tutorial-2`), made from `kln90b/src/content/docs/getting-started/tutorial-2.mdx`. Needs
tutorial-1. Researcher, writer and reviewer: Opus. `kln90b/docs/plan/tutorial-2.md` and `tutorial-2-approach.md` say how
the KLN 90B's page is built, and the style guide's section 17 holds in full, except its rules on the external switch for the
course mode and on Super NAV 5, which the KLN 89 does not have.

**Not split** (coordinator, 2026-12-29): the research staged the whole flight, and the narrative carries over. One writer writes
the whole page.

## Sections

The headings and their order are the KLN 90B's. The tutorial owns no topic. What changes:

- **What you need, Entering the flight plan, Loading the SID, Loading the STAR, Loading the approach, The flight plan in the
  EFB**: carried over with the KLN 89's steps. The page area shows one page, so each load ends on FPL 0 and the APT pages
  are selected again for the next one.
- **Deleting the waypoints the flight plan holds twice**: the same five in the same order. After `ENT` the cursor can stand on the
  header of a procedure, where <kbd>CLR</kbd> asks to delete the whole procedure: the steps have the pilot read the row
  before <kbd>CLR</kbd>. A screen of the question (`fpl-0-delete`).
  Then **what only the KLN 89 has**: the column beside the waypoints, turned to `Dtk`, to compare the courses with the
  charts leg by leg (`fpl-0-dtk`). The desired track to TITON shows about 290° here for the first time, against 284° on the chart. The
  explanation is a rule of the style guide ("Explain a surprise where the pilot first sees it"): one sentence here with the
  link to the box in The departure.
- **The departure**: the OBS button alone changes the course mode; every paragraph "without a GPS CRS switch" goes. The
  indicator is set to 284° right before OBS is pressed. A unit that does not read the indicator puts the cursor on
  the selected course: one paragraph. The Direct To page flies the offered waypoint with one `ENT`.
- **The hold at TITON**: the same, with OBS.
- **En route**: the safe altitudes on ALT 1; the map on NAV 4, already in actual track up and `AUTO`; VNAV on ALT 2 with
  the groundspeed 120 and the vertical speed -0600 (300 ft per NM, 2.8°), COVOG chosen from the waypoints of FPL 0.
- **The descent and the arrival**: flown on NAV 1 with `Vnv` in its last line, because NAV 4 cannot show VNAV. In the order of
  the flight: the airspace alert for the Seattle Class B past RADDY, `Vnv Alert`, the descent point, the arming with
  `Press ALT To Set Baro`, the course at AUBRN and at DUANE. The descent point and the arming do not coincide here.
- **The approach**: on NAV 4 with the cross-track error in the bottom field of the status column; the mode annunciation stays
  `Leg`, so the ACTV annunciator and `CDI Scale:` tell the approach active mode. For the missed approach the pilot turns
  to NAV 1 before the Direct To button, because NAV 4 offers the MAP (kln90b#653).
- **A visual approach without approaches on the unit**: VNAV to KBFI on ALT 2 with the offset -03.

**What the KLN 90B lacks, and whether the flight uses it** (house rules, section 6): the column on the FPL page, yes (above);
the `Vnv` line of NAV 1, the waypoint of ALT 2 chosen from FPL 0 and the bottom field of NAV 4, yes; the arrow of SUA 1
and the airspaces on NAV 4 are taught in Tutorial flight 1. The RAIM prediction, the nearest Center, the flight times and the
calculators are on both units, and the KLN 90B's tutorial does not teach them, so this one does not either.

## Screens

Under `kln89/screens/tutorial-2/`, staged from `kln89/screens/shared/tut2.ts`. With the KLN 90B's id: `fpl-0-route`,
`apt-7-sid-procedure`, `apt-7-sid-load`, `fpl-0-sid`, `apt-7-star-procedure`, `apt-7-star-transition`, `apt-7-star-load`,
`fpl-0-star`, `apt-8-approach`, `apt-8-iaf`, `apt-8-load`, `fpl-0-done`, `fpl-0-done-approach`, `direct-to-ykm`, `nav-radial`,
`obs-titon`, `alt-baro`, `direct-to-fevas`. With an id of their own: `fpl-0-delete`, `fpl-0-dtk`, `nav-1-obs-284`, `nav-1-leg-titon`,
`alt-1-cascades`, `nav-4-cascades`, `alt-2-vnav-covog`, `nav-1-vnav-countdown`, `nav-1-vnav-arm`, `nav-1-descent`, `nav-4-apr`,
`nav-1-past-threshold`, `alt-2-vnav-kbfi`.

## As written (2026-12-29)

The page follows the sections above, and all screens could be staged. `nav-4-apr` stands 1.6 NM before DUANE, because the steps of the cursor take
the staged aircraft on. The screens differ in the desired track by 1° between the ground (291° to TITON) and the leg (290°); each text gives what its
screen shows.

The descent point lies about 3 NM before HUMPP, `Vnv Alert` comes about 6 NM and the arming about 2 NM before it (120 kt, -0600). `ESA` stays at
16,800 ft past RADDY, although the rule on the ALT chapter would let it fall; the page makes no promise about it.

## Changes for both, in the KLN 90B's Tutorial flight 2

Staged on the KLN 90B too: the airspace alert for the Seattle Class B past RADDY and its place beside `VNV ALERT` on the MSG page,
`INSIDE SPC USE AIRSPACE` in the visual approach, `IF REQUIRED SELECT OBS` that comes again when the pilot leaves the hold at LOFAL, and the way to
APT 7 on a unit without APT 8.

## For the maintainer's flight in the simulator

1. "Checked with" names only the AIRAC of the screens; the flight adds its own.
2. YKM7, CHINS5 and the approach ask no runway; TITON, CADED and CHINS bring up no Duplicate Waypoint page.
3. The courses of the `Dtk` column on V4 and the STAR against the charts. The page explains only the leg to TITON.
4. OBS on the radial: 284 in the status column centers the needle; back in leg mode 290° (each course can differ by 1°).
5. Airspace alerts near Yakima and on V4: the extract holds only Class B and Class C, the simulator more.
6. VNAV: the order descent point, then arming; `MSA` and `ESA` 16,800 ft past CHINS.
7. The ARM and ACTV annunciators, and the message at DUANE (315° or none).
8. The missed approach from NAV 1, and the reminder that comes again at LOFAL.
9. The EFB after `REQUEST FROM AVIONICS`.
