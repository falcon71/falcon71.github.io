# Package controls (2)

Controls and display; Keyboard mode. The first package of the pilot's manual and the measure for the size of the
others (`kln89/docs/manual-plan.md`, "Why the packages are this size"). Needs site. Researcher and writer: Opus for
Controls and display, Sonnet for Keyboard mode. Reviewer: Opus. `kln90b/docs/plan/controls.md` says how the KLN 90B's
pages are built.

**This package names things.** Every later page uses the names it settles for the controls, the parts of the screen
and the lines of a page, and the coordinator enters them in the word list of the house rules (section 4) before the
package closes. The reviewer checks each against the official term. The developer section was written first and
named the controls from the code, unchecked: a name this package changes is changed on the developer pages in the
same commit (`grep -rn` over `kln89/src/content/docs/developers/` and the annotations).

## Names

Settled, and checked by the review (2026-12-27). The **status column** (left, four lines), the **page divider**, the page
(right, 16 characters on four lines), the **annunciator bar** (the bar under the page that stands over the page type printed on the
front panel). In the status column, top to bottom: the distance to the active waypoint; the identifier of the active waypoint
or the groundspeed; the **enter prompt** or the **message prompt**, and the **mode annunciation** (`Leg` or the selected course); the
**page identification**, in whose place the **CRSR annunciation** `*CRSR*` stands. **Scratchpad messages.** The power knob, the
outer knob, the inner knob, the photocell; a **cyclic field** (a field that CLR changes, `>` in front); the **scanning window** of NAV 4; <kbd>CRSR</kbd>, <kbd>MSG</kbd>, <kbd>OBS</kbd>, <kbd>ALT</kbd>, <kbd>NRST</kbd>, Direct To, <kbd>CLR</kbd>,
<kbd>ENT</kbd> buttons.

## Controls and display (`unit/controls-and-display`)

Made from `kln90b/src/content/docs/unit/controls-and-display.mdx`. Sections, with their anchors:

1. Summary.
2. `#the-front-panel`: the drawing with numbered markers (`KlnUnit.astro` gets the KLN 90B's `markers` prop; the hero is
   unchanged) and the table. The automatic brightness takes the place of the paragraph on the brightness knob: one sentence on
   the minimum of SET 11.
3. `#the-screen`: the status column, the page divider, the page, the annunciator bar. `#the-status-column` (the KLN 90B's
   `#the-status-line`): each line, the `+`, scratchpad messages; the message prompt hides the enter prompt.
   `#what-flashes`: the three looks of the cursor.
4. `#selecting-a-page` with the box; ACT comes back on ACT 1. `#the-page-tree` (one table), `#pages-with-a-plus-sign`,
   `#pages-that-no-knob-reaches`: the general rule, then only what surprises (the menu of NRST, whose cursor stays on; ALT 1
   and ALT 2; the waypoint page shown for approval; the message page, where a knob step also turns the page beneath), each with
   the link to its owner. No table of every way to close every page (style guide, section 8).
5. `#page-pairs` and `#pages-that-use-the-whole-screen` go: there is one page, and only the message page and the power-on
   pages use the whole screen, which one sentence of `#the-screen` says.
6. `#entering-data-with-the-cursor`: the cursor, its start field, `Leg` as a stop in one sentence with the link to Modes of
   operation. `#fields-the-knob-changes-directly`, `#entries-that-take-effect-with-ent` (the procedure for SET 1),
   **new** `#fields-that-clr-changes` (the `>` in front; examples, not a list of every field), `#questions-in-lists`.
7. `#scanning`: with the cursor on an identifier too; NAV 4 in place of Super NAV 5. What the scan goes through is Waypoints
   and the database's.
8. `#using-the-controls-in-the-simulator`: keyboard mode only. The mouse on the knobs is the aircraft's, and no aircraft
   carries the unit yet.
9. Where to go next.

## Keyboard mode (`unit/keyboard-mode`)

Made from `kln90b/src/content/docs/unit/keyboard-mode.mdx`, with its sections and anchors: `#entering-keyboard-mode`, `#the-keys`,
`#leaving-keyboard-mode`, `#switching-keyboard-mode-on-and-off-with-hardware`.

## Screens

| Screen | Page |
| --- | --- |
| `pages/nav/home-nav-1` gets its fields | Controls (also in the drawing) |
| `pages/nav/nav-2`: the identifier of the active waypoint in the status column | Controls |
| `display/scratchpad-invalid-entry`: `Invald` / `Ent` on SET 2 | Controls |
| `pages/set/set-6-cursor` (the KLN 90B's `set-3-cursor`), `pages/apt/apt-1-ksea-cursor` | Controls |
| `direct-to/ident-entry`, `pages/set/set-1-latitude-entry` | Controls |
| `pages/nav/nav-1-fly-left`: a field that CLR changes | Controls |
| `pages/fpl/fpl-0-delete-question` | Controls |
| `display/keyboard-mode-fpl-0` | Keyboard mode |

`display/page-pair-fpl-0-dt-1` and `display/status-line-crsr-both-sides` have no counterpart.

## Left with the maintainer (2026-12-27)

- The sentence of Keyboard mode that the simulator ignores joysticks while keyboard mode is on is carried over from the KLN 90B
  page; the unit's code does not show it.
- Two bug candidates wait for the approval to be filed: keyboard mode started by the hardware toggle on NAV 4 has no sign on
  the screen; <kbd>Backspace</kbd> on a waypoint page shown for approval drops the entry. The paragraphs are in `#the-keys` and
  `#switching-keyboard-mode-on-and-off-with-hardware`; they get the comment with the issue.
- A question: the waypoint page shown for approval shows `APT+4` and `APT+5`, but the inner knob does not step through the
  further runways and frequencies. Waypoints and the database describes it.
