# Package power-on (3)

Power-on and initialization. Needs controls. Researcher and writer: Sonnet. Reviewer: Opus.
`kln90b/docs/plan/power-on.md` says how the KLN 90B's page is built.

## Power-on and initialization (`unit/power-on`)

Made from `kln90b/src/content/docs/unit/power-on.mdx`. Largely written anew inside the KLN 90B page's sections: the
sequence has other pages. Sections, with their anchors:

1. Summary.
2. `#turning-the-unit-on`: the power knob (no gesture: the code knows only on and off), turning off, the short loss of power. The
   screen has no warm-up, so the KLN 90B's box goes; how long it takes to the Self Test page is said here once. `#an-aircraft-loaded-with-the-engine-running`.
3. `#the-power-on-page` (in place of the Turn-On page): one or two sentences and the screen. Nothing can be written on it. The logo
   before it is named without the maker's name and gets no screen (style guide, section 3, trademarks).
4. `#the-self-test-page`: instruments, altitude, baro setting; <kbd>ENT</kbd> once from the start; the beeps (Availability box). **No section for
   `Fail`**: without simulated failures only a start whose data never arrives brings it (style guide, section 8); the field explanation says it.
5. `#the-pages-after-the-self-test`: **new** `#the-initialization-page` (fields, `Ref`, each entry acts at its own <kbd>ENT</kbd>, no approval of the
   waypoint, date and time locked while NAV ready, `NoSuch` `Wpt`), `#the-vfr-only-warning-page`, `#the-database-page`, **new**
   `#the-fuel-on-board-page`. The OBS warning page goes.
6. `#the-first-page` (the KLN 90B's `#the-first-pages`; there is one page): APT 5 or NAV 1; the message of a deleted waypoint.
7. `#initializing-the-position-and-the-time`: when it is needed (default `Real`, SET 12), the procedure on the Initialization page first, then SET 1
   and SET 2 for later; what to do when the unit does not become NAV ready.
8. `#what-the-unit-keeps-while-it-is-off`: the three classes.
9. Where to go next.

The names of the pages: a page both units have keeps the name of the style guide's word list (the Self Test page, the VFR-only warning page,
the Database page); the Power-On page, the Initialization page and the Fuel on Board page are the KLN 89's own.

Owned elsewhere, one sentence and the link: the baro setting and the tones of the approval (Airspace and altitude alerting), the fuel on board
(OTH chapter), the first character of an entry and `Recycle Power to Use` (Waypoints and the database), the receiver (GPS reception and RAIM), the
list of time zones (SET chapter).

## Screens

| Screen | Shows |
| --- | --- |
| `power-on/power-on-page` | the Power-On page (from the KLN 90B's `power-on/turn-on-page`) |
| `power-on/self-test` | exists; its explanations are brought up to the page |
| `power-on/initialization-page` | the page as it appears, the unit remembers KSEA |
| `power-on/initialization-page-waypoint` | the aircraft is at KPDX and `KPDX` has been entered at `WPT:` |
| `power-on/vfr-only-page`, `power-on/database-page`, `power-on/database-page-expired` | as in the KLN 90B manual |
| `power-on/fuel-on-board-page` | with a plausible value |
| `pages/set/set-2-date-entry`, `pages/set/set-1-latitude-entry` (exists) | as in the KLN 90B manual |

## As written (2026-12-27)

The sections and anchors above are the page's, reviewed in two rounds. The one Good to know box opens
`#initializing-the-position-and-the-time`: the first flight, whose search no entry shortens. SET 2 refers to the steps of the Initialization page instead of
repeating them. The screen `power-on/initialization-page-no-such-wpt` was added in the review. All planned screens were staged.

The page is largely new inside the KLN 90B's sections; read The Power-On page, The Self Test page, The Initialization page and The Fuel on Board page as new text.

## Answers of the maintainer (2026-12-27)

- The package was approved as written.
- Filed: kln90b#639 (the reference airport of the Initialization page does not follow a first fix), with its comment at the field `ref` of the three screens
  `power-on/initialization-page*`; kln90b#641 (question: the first page when the last active waypoint is
  no airport; the maintainer checks the trainer), with its comment at The first page.

## The pin 11e8729f (2027-01-01)

The section `#turning-power-off` (an aircraft with an emergency battery) with the screen `power-off-prompt` is new and has no source in the KLN 90B's
manual. The comments of kln90b#639 and kln90b#641 are resolved.
