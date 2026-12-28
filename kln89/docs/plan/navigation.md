# Package navigation (7)

Modes of operation; Sequencing and turn anticipation. Needs nearest-direct-to. Researcher, writers and reviewer:
Opus. `kln90b/docs/plan/navigation.md` says how the KLN 90B's pages are built. Kept at the KLN 90B's size: a
mistake here is costly, and the reviewer checks every carried-over sentence.

## Modes of operation (`operation/modes-of-operation`, `sidebar.order` 6)

Made from `kln90b/src/content/docs/operation/modes-of-operation.mdx`; `pages/mod.mdx` gives nothing of its own, because the unit has no pages of the modes.
The KLN 90B's sections and anchors in its order. One button selects the mode in every installation; the unit never turns the external indicator.

1. Summary: the OBS button, the mode annunciation in the status column.
2. `## The active waypoint` (screen `pages/nav/home-nav-1`, `rows="1"`), `### No active waypoint`.
3. `## Leg mode` (screen `pages/nav/home-nav-1`).
4. `## OBS mode` (screen `navigation/obs`: NAV 1, the course set on the unit), with
   - `### Selecting leg or OBS mode`: the OBS button in one short section; the cursor goes onto the course where the course is set on the unit. "Without a GPS CRS switch" goes, and so does the
     Availability box.
   - `` #### `No Act` `Wpt` in the status column ``: the message, and what catches the pilot: the unit is in OBS mode although the annunciation reads `Leg`, so the next waypoint that becomes
     active is flown in OBS mode; a second press goes back (screen `navigation/no-actv-wpt`).
   - `### The selected course`: two cases, the unit reads the indicator or the pilot sets the course on the unit; the procedure on the mode annunciation, which any page serves (screen
     `navigation/obs-cursor`). No screen for the course read from the indicator: it looks like `navigation/obs`.
5. `## The course messages`: `` ### `Adj Nav Crs to nnn°` `` (screen `navigation/msg-adj-nav-ind-crs`), `` ### `GPS Course is nnn°` `` (screen `navigation/msg-gps-course`),
   `` ### `OBS Waypoint > 200nm` `` (screen `navigation/msg-obs-wpt`). "The indicator does not follow" goes.
6. `## Changing between the modes` (screen `navigation/obs-to-leg`).
7. `## The mode annunciations`: `Leg` and the course, each as an excerpt of the status column; that both read the same in the approach modes, and what shows the approach mode instead.
8. `## The CDI scale factor` (drawing `CdiScale`; screen `navigation/cdi-scale`): changed on NAV 1.
9. `## Magnetic variation`: `### Entering a magnetic variation` (new: SET 2 takes one anywhere, and it stays until `Auto` is selected; screen `navigation/set-2-magvar`),
   `### Flying without a magnetic variation`, `` ### `Magnetic Var Invalid` `` (screen `navigation/msg-magnetic-var`; the message of an entered 0° in one sentence),
   `` ### `User-Defined Mag Var` `` (screen `navigation/msg-user-magvar`), `` ### `Mag Var for Published` `` (the VOR's and the approach's; screen `navigation/msg-published-vor`).
   An approach's own variation: one or two sentences, linking Non-precision approaches.
10. `## Where to go next`.

## Sequencing and turn anticipation (`operation/sequencing`, `sidebar.order` 7)

Made from `kln90b/src/content/docs/operation/sequencing.mdx`, with its sections and anchors in its order. The unit differences are where the alert shows and SET 4; the rest of what differs are pin
differences (below).

- Waypoint alerting: the identifier in the status column flashes; on NAV 1 and on the waypoint page of the active waypoint the arrow does (screen `sequencing/alert`: FPL 0).
- Turn anticipation: screen `sequencing/turn` (NAV 1), drawing `TurnAnticipation`; what follows from Super NAV 5 goes.
- Turning off turn anticipation: SET 4 (screens `pages/set/set-4`, `pages/set/set-4-cursor`).
- `### Far off the leg` is rewritten: the unit plans a transition only while you fly along the leg.

**The depth.** Left out as edge cases or as inner workings: the case between 4 and 5 NM off the leg, the 10 seconds between two checks, the bank of small turns and the exact range of the alert (it is
"about 20 seconds"), the closure along the leg, the change of mode without a position, the DTK that differs by a few degrees after a change to leg mode. Turns at DME arcs are the package sid-star's.

## Pin differences

The KLN 89's pin has these fixes of the shared core, the KLN 90B's pin has none of them (checked in both logs, 2026-12-28). Each paragraph that describes one carries the mark of the house rules,
section 3, "Two pins".

| Issue | What the KLN 89 does |
| --- | --- |
| 613 | the alert comes 36 seconds before a fly-over waypoint; before a turn its time follows the bank ("about 20 seconds" stays true) |
| 612 | turn anticipation begins at most halfway along the shorter of the two legs |
| 611 | no turn anticipation at 50 kt or less |
| 614 | a transition is planned only on course (within 1 NM of the leg, the track within 60° of its course), and it ends more than 4 NM off, 1 NM in approach arm and approach active mode, where the next leg becomes active |
| 624 | after a turn begun abeam the waypoint, the D-bar shows the distance from the waypoint until the turn is over |
| 616 | with turn anticipation off, the unit sequences on the inside of the turn before the waypoint |
| 605 | turns onto and off a DME arc have a circle of their own (package sid-star) |

615, 621 and 622 change nothing the manual says.

## As written (2026-12-28)

Reviewed in two rounds. The sections, anchors and screens are the ones planned above. "Far off the leg", "Entering a magnetic variation" and the messages `GPS Course is nnn°`, `User-Defined Mag Var` and
`Mag Var for Published` are largely new text; everything else compares well with its source.

- **Not staged:** the course read from the external indicator (it looks like the course set on the unit) and the approach modes, in which the mode annunciation reads the same. `navigation/set-2-magvar` shows the
  open entry, because an entered value raises a message.
- **Changes for both, made in both manuals:** at a waypoint with a leg after it the TO/FROM indicator never shows FROM (run on both units); the alert goes on longer where the waypoint is passed off the leg; the number of the
  selected course changes with `ACTIVATE` only where the course is set on the unit; the course message comes with the desired track, not with the next active waypoint; "a little" is gone in Direct-to.
- **Earlier KLN 89 pages corrected:** the start of the cursor in OBS mode (Controls and display); the variation of the radial `Fr` (the bearing field of the VOR screens).
- **kln90b#658** (open): the head of the active leg symbol on FPL 0 does not flash during the alert; both pages describe that, with the comment.
- **Filed: kln90b#660** (both units): a knob step on the CDI scale in approach active mode ends the narrowing before the FAF. No sentence of the page describes it, so it carries no comment.

## Notes from controls

Paths are below `vendor/kln89/kln89/src/`; found by the research of the package controls (2026-12-27).

- The mode annunciation is a stop of the cursor only while the unit does not read the course from the indicator, in leg mode as in OBS mode (`controls/ModeField.tsx:21-27`). On `Leg` neither knob nor button does anything; on the course the inner knob changes it by 1°. In OBS mode the cursor then starts on the course (`pages/FourLinePage.tsx:90-94`). Controls and display says one sentence and links `#obs-mode`.
- OBS mode without an active waypoint shows `No Act` / `Wpt`, and the mode annunciation keeps `Leg` (`KLN89BCore.ts:666-675`).
- A screen with the course set on the unit needs `boot.panelXml` with `<Input><ObsSource>0</ObsSource></Input>`.

## Notes from nearest-direct-to

Paths are below `vendor/kln89/kln89/src/` (2026-12-28).

- Direct-to links two planned anchors on Modes of operation: `#adj-nav-crs-to-nnn` and `#gps-course-is-nnn`. The messages are one line each, `Adj Nav Crs to nnn°` (the unit reads the external
  indicator; off by more than 5°, at once at a change of the leg and otherwise after 12 s; `data/ModeMessages.ts:19,88-118`) and `GPS Course is nnn°` (the unit does not read
  it; the desired track changes by more than 5° or nothing was active before; one-time message; `data/CourseMessage.ts:19-35`). Both come in leg mode only.
- The unit never turns the course on the external indicator (`settings/KLN89BPlaneSettings.ts:183`). It reads it, or the pilot sets the course on the unit.
- Direct-to also links `#the-active-waypoint`, `#obs-mode` and `#changing-between-the-modes` there, and `#waypoint-alerting` on Sequencing.
