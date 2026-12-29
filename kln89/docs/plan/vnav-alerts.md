# Package vnav-alerts (12)

VNAV; Airspace and altitude alerting; the ALT chapter. Needs approaches. Researcher and writers: Opus for VNAV,
Sonnet for the rest. Reviewer: Opus. `kln90b/docs/plan/vnav-alerts.md` says how the KLN 90B's pages are built. Kept
at the KLN 90B's size: VNAV is the unit's own.

| Page | Made from | What to check in the code |
| --- | --- | --- |
| VNAV (`operation/vnav`) | `operation/vnav.mdx` | Largely anew inside the KLN 90B page's sections: the unit has a class of its own (`vendor/kln89/kln89/src/data/Vnav.ts`, `VnavAlert.ts`), and the pilot defines the descent in another way than on the KLN 90B. The states, the countdown, the alert, which waypoint, what ends it: each from the code. The KLN 90B page's section on the angle and its drawing are reworked or go |
| Airspace and altitude alerting (`operation/alerts`) | `operation/alerts.mdx` | The airspace alert is the core's (`vendor/kln89/klncore/src/data/navdata/AirspaceAlert.ts`; texts in `vendor/kln89/kln89/src/data/navdata/AirspaceAlertTexts.ts`); altitude alerting too (`vendor/kln89/klncore/src/services/AltAlert.ts`), with its settings on one SET page. The KLN 90B page's section on the height above an airport goes. The baro setting keeps its section |
| ALT chapter (`pages/alt`) | the ALT page of `operation/alerts.mdx`; the safe altitudes and the altitude and VNAV fields of `pages/nav.mdx` | ALT 1 and ALT 2 (`vendor/kln89/kln89/src/pages/AltPage.tsx`, `vendor/kln89/kln89/src/data/AltitudeMinimums.ts`). The chapter says how the ALT button steps through the pages and back. Minimum safe altitudes are owned here, with the KLN 90B chapter's anchor `#minimum-safe-altitudes` |

## Sections

As written (2026-12-29). Headings and anchors are the KLN 90B's where the section exists there.

### VNAV (`operation/vnav.mdx`, `sidebar.order` 10)

Owns VNAV: the setup, the start, the states, the message, the waypoint, the end.

- Summary: a descent or a climb to the selected altitude at a waypoint or a set distance before or after it, set up on ALT 2 as a vertical speed at a groundspeed.
- `#what-vnav-does`: the drawing `VnavPath.astro` with the numbers of the screens (-0700 fpm at 123 kt).
- `#setting-up-a-descent-or-a-climb`: the procedure on ALT 2, the groundspeed before the vertical speed; the Good to know box on the offset. `#vnav-without-an-altitude-input`.
- `#starting-vnav`: the cursor arriving on the vertical speed, turning it. `#the-vertical-speed-stays-at-0000` (own heading, since a pilot searches for it): the groundspeed of 0, a descent planned too early.
- `#flying-the-vertical-path`: the states on ALT 2 and in the last line of NAV 1, the only place of the 60 minutes; another groundspeed than planned. `#vnv-alert`: the only place of the 90 seconds.
- The Good to know box is the offset's, as in the KLN 90B manual; that the groundspeed comes first and that the unit keeps the last one stands in plain text before the steps.
- `#the-vertical-speed` in place of the KLN 90B's `#the-angle`: sign, range, the path as a slope, what the groundspeed field does while VNAV runs. No page of the unit computes a vertical speed.
- `#which-waypoint-vnav-can-use`: chosen with the knob, nothing is refused; the KLN 90B's `#invalid-vnv` goes.
- `#when-vnav-ends`: with the offset after the waypoint; stopping with a vertical speed of 0. `#where-to-go-next`.

### Airspace and altitude alerting (`operation/alerts.mdx`, `sidebar.order` 14)

Owns the baro setting, altitude alerting, the airspace alert. The KLN 90B's `#the-alt-page` goes to the ALT chapter, `#the-height-above-airport-alert` goes for good.

- `#the-baro-setting`: with the procedure on ALT 1 (from the KLN 90B's `#the-alt-page`), SET 8 for the unit, `Press ALT To Set Baro` as a link.
- `#altitude-alerting`: Availability box; the alert, the warn altitude and the volume on SET 9, the selected altitude on ALT 2. `#the-aural-alarm` (the tones, the altitude alert annunciator, the one Good to know box), `#the-altitude-deviation-alert`.
- `#the-airspace-alert`: the drawing `AirspaceAlert.astro`; SET 7. `#airspace-alert`, `#inside-sua`. `#where-to-go-next`.

### ALT chapter (`pages/alt.mdx`, `sidebar.order` 12)

Owns how the ALT button opens, steps through and leaves the pages; the fields; the minimum safe altitudes.

- Summary; `#opening-the-alt-pages` (the button, the cursor, the knobs with the cursor off).
- `#alt-1-baro-setting-and-minimum-safe-altitudes`, with `#minimum-safe-altitudes`.
- `#alt-2-altitude-and-vnav` (from the KLN 90B's NAV 4), with `#alt-2-without-an-altitude-input`.
- `#where-the-alt-pages-are-used`.

The chapter is assembled from sections of two KLN 90B pages and is read as a new page; its first part and the section on ALT 2 have little to compare.

## Screens

- By the writer of VNAV: `pages/alt/alt-2` (entered, inactive, cursor off), `pages/alt/alt-2-cursor` (as the ALT button opens it, the cursor on the selected altitude 09000, inactive; Airspace and altitude alerting shows it), `pages/alt/alt-2-no-altitude`,
  `vnav/alt-2-started`, `vnav/alt-2-countdown`, `vnav/alt-2-active`, `vnav/nav-1-countdown`, `vnav/vnv-alert`.
- By the writer of the alerts and the ALT chapter: `pages/alt/alt-1` (cursor on the baro setting, `MSA` and `ESA` different), `alerts/alt-1-millibars`, `pages/set/set-9-cursor` (alerting installed, `Alert: ON`), `alerts/airspace-alert`,
  `alerts/inside-spc-use-airspace`.

Not staged: `Vnv Armed` (it shows only 60 minutes or more ahead or at 0 kt; the table of the states names it), SET 7, and the tones and the annunciator.

## Pin differences

- Issue 597: `MSA` and `ESA` reach 5 NM beyond the position and the leg. Issue 196: the grid from open data, 60°S to 74°N, with mapped obstacles.
- Issue 582: the airspace alert also takes TMAs and CTAs. Issue 571: it leaves out Class B, Class C, TMA and CTA above 19,500 ft.

## Notes from other packages

All used (2026-12-29).

## Changes to earlier pages

Made by the seam check: NAV chapter, the `Vnv` line of NAV 1, links `#flying-the-vertical-path`; Modes of operation, `ESA`, links `#minimum-safe-altitudes`. No earlier page had to be cut back.

## Issues filed

kln90b#677 to kln90b#680 (2026-12-29), found at 1acd5b1d; the maintainer checks them in the trainer. Paths are below `vendor/kln89/kln89/src/`.

- kln90b#677: `Vnv Alert` is lost when a click of the vertical speed on ALT 2 arms a start 90 s or less ahead on the way to a steeper value (`data/VnavAlert.ts:26-42`); by its code the KLN 90B has it too (`vendor/kln90b/kln90b/services/VnavAlert.ts`). VNAV, `#vnv-alert`, the last sentence.
- kln90b#678: the knob does nothing on the vertical speed while the path needs less than 50 fpm (`pages/AltPage.tsx:448-453`). VNAV, `#starting-vnav`, the first paragraph, and `#the-vertical-speed-stays-at-0000`, the second cause.
- kln90b#679: in OBS mode, a course turned so that the unit is on the FROM side ends an armed VNAV with an offset (`data/Vnav.ts:437-441`). No page describes it.
- kln90b#680: the limit of an offset after the waypoint is not applied when the active waypoint changes by sequencing (`data/Vnav.ts:345-349`). No page describes it.
