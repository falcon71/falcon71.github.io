# Package approaches (11)

Non-precision approaches. Needs sid-star. Researcher, writer and reviewer: Opus. `kln90b/docs/plan/approaches.md`
says how the KLN 90B's page is built. Kept at the KLN 90B's size.

## Non-precision approaches (`operation/approaches`)

Made from `kln90b/src/content/docs/operation/approaches.mdx`. Same logic: the approach modes, their conditions and
the scale along the approach are the core's (`vendor/kln89/klncore/src/services/ModeController.ts`,
`vendor/kln89/klncore/src/data/ApproachMessages.ts`, `ReceiverIntegrityMessages.ts`).

- What the pilot sees and does is the unit's own, and is checked statement by statement: the steps of loading
  (`vendor/kln89/kln89/src/pages/Apt8Page.tsx`, `ApproachSteps.tsx`, `vendor/kln89/kln89/src/data/ApproachLoad.ts`), the approach in FPL 0,
  what shows that the approach is armed or active (the unit's screen may show less than the KLN 90B's; the
  annunciators of the aircraft: `vendor/kln89/kln89/src/Interconnect.ts`), the switch of the aircraft (`vendor/kln89/kln89/src/pages/MainPage.tsx`).
- The variation of an approach and its message (`vendor/kln89/kln89/src/data/ModeMessages.ts`).
- RAIM in an approach links GPS reception and RAIM; the prediction is a page of the OTH chapter.
- Availability box: approaches need a unit approved for them. The two rules and the missing ILS approaches as in the
  KLN 90B page, with its two Good to know boxes (style guide, section 11).
- The drawing of the CDI scale along the approach is copied.

## The sections (2026-12-28)

One session, one writer. Headings, order and anchors are the KLN 90B's; `sidebar.order` 9. A heading that quotes the screen quotes the KLN 89's text.

1. Summary and Availability box: the approval alone decides, a GPS APR switch is no part of it. The wording of the box is the one that Direct-to already has.
2. "Which approaches the unit offers" (screen `approaches/apt-8-kolm`), with both Good to know boxes. "as on the real KLN 90B" goes. The best kind of approach stands on APT 3. The forms of the names are the
   APT chapter's: one clause and the link, the letter that a runway approach does not show included.
3. "Loading an approach": the steps of this unit, `apt-8-kolm-iaf`, `apt-8-kolm-load`. An airport that FPL 0 does not hold: no question, the airport is not added, the approach goes to the end; text only, no screen.
   Then `#an-approach-starts-only-at-an-iaf`, `#waypoints-that-fpl-0-holds-twice` (the one copy that the unit deletes itself: one sentence and the link to `#xxxxx-deleted`), `#replacing-an-approach`
   (`replace-question`; make-room can follow), `#where-the-approach-goes-in-fpl-0`.
4. "The approach in FPL 0" (`fpl-0-kolm`, `fpl-0-kolm-end`), with the suffixes and the places where they show, and `` ### `Invald` `Add` and `Invald` `Del` `` (`#invald-add-and-invald-del`; screen `invald-del`).
5. "Arming the approach": the ARM annunciator, and the scale line of NAV 1 as the one sign on the unit's own screen; without a GPS APR switch the unit arms by itself all the same, and only deleting the approach disarms it.
   `` ### `Press ALT To Set Baro` `` (`press-alt`), `` ### `No Apr` `In Fpl` in the status column `` (`#no-apr-in-fpl-in-the-status-column`; `no-approach`), `` ### `Arm GPS Approach` `` (`arm-gps-approach`).
6. "Activating the approach": the ACTV annunciator.
7. "The CDI scale factor along the approach" (`#the-cdi-scale-factor-along-the-approach`) with the drawing `ApproachCdiScale`; its labels are "en route", "approach arm mode" and "approach active mode" in short.
   The narrowing ends when the pilot selects ±0.30 NM by hand in approach active mode: no text, or the comment kln90b#660 where a sentence says otherwise.
8. "RAIM in an approach" with the two messages (`apr-mode-inhibited`, `press-gps-apr`). RAIM that "has found an error" is left out: the unit has no failures (house rules, section 6).
9. "Flying the approach": the same example, `armed` and `active` as NAV 1 with the scale line, NAV 4 in place of Super NAV 5; one sentence that one variation holds for the whole approach, with the link
   `/kln89/operation/modes-of-operation/#magnetic-variation`. `#vectors-to-final`, `#course-reversals-and-holds-in-an-approach`, `#dme-arcs-in-an-approach`.
10. "The missed approach": `at-map` as NAV 1, `direct-to-missed`; what the Direct To page offers from NAV 4 (comment kln90b#653); `Used as:` in one sentence and the link; without the airport in FPL 0 the MAHP stays active.
11. "Changing or deleting an approach": `change-apr`, `change-apr-apt-8` (new; APT 8 stands in place of FPL 0 with the cursor on the loaded approach), `delete-apr`.
12. "Where to go next".

No counterpart: `add-airport`.

**Changes for both** (the KLN 90B page gets the same sentence; checked in the code of both pins):

- The missed approach: with no waypoint after the MAP in the approach, the Direct To page offers the airport behind the approach, and a blank identifier only where nothing follows. Direct-to of both manuals, "The default waypoint",
  item 4, says "a blank identifier when there is none" and is corrected with it.
- `Press GPS APR for NAV`: press the switch before the Direct To button; while the navigation is flagged, the Direct To page offers the MAP even past it.

- "Replacing an approach": loading another approach does not end approach active mode, and how the pilot returns to approach arm mode.

**Pin differences:** the shared code of the approach modes is the same at both pins. Two sentences on DME arcs carry the mark `issue 603`: the exception to `Invald` `Del`, and what an approach that starts on an arc begins with.

## As written (2026-12-28)

Approved by the maintainer on 2026-12-28. The page was reviewed in two rounds; sections, anchors and screens are the ones planned above, except:

- "Arming the approach" opens with an Availability box of its own for the GPS APR switch and its annunciators.
- The screens `armed`, `active` and `at-map` are NAV 1 alone. The scale line replaces the D-bar on NAV 1, so the first two show no D-bar.
- `change-apr-apt-8` is recorded as made from the KLN 90B's `apt-8-kolm`.
- Direct-to of the KLN 89, "`Used as`", "The default waypoint" and "Flying direct to a waypoint of the flight plan": only a waypoint with a suffix in the approach brings up the question; the example is RNAV 17 at KTIW via CARRO.

**Taken from the code only:** the KLN 90B side of the two sentences on the Direct To page past the MAP.

**Filed on 2026-12-28:**

1. kln90b#670: loading another approach in approach active mode leaves the unit in that mode (both units; comment in "Replacing an approach" of both pages).
2. kln90b#671: the CDI scale factor stays at ±0.30 NM in approach arm mode when the MAP is no longer ahead, as after a canceled direct-to past the MAP (both units). No sentence describes it, so it has no comment.
3. kln90b#672: a typed direct-to to the first waypoint of an approach that is also its holding point flies to the holding point without a question (KLN 89; comment in Direct-to, "`Used as`").

**Open issues whose fix changes the page or its screens:** kln90b#653 (the missed approach from NAV 4).

## The pin 11e8729f (2027-01-01)

The comments of kln90b#653 and kln90b#670 are resolved. The CDI scale factor changes gradually in both directions, and NAV 1 shows the factor in use;
the drawing follows. The paragraphs carry marks, because the KLN 90B's pin lacks the changes.
