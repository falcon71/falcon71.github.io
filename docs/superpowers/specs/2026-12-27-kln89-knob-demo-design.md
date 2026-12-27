# The knob demo of the KLN 89: design

The maintainer approved this design on 2026-12-27. The work comes ahead of the package help-quickstart
(`kln89/docs/plan/help-quickstart.md`), which writes the text of the Quickstart.

## Intent

A pilot who has never seen the KLN 89 learns three things by turning its knobs: that the names of the page types below
the display give the order of the outer knob, that the page marker above them shows the selected page type, and how the
two knobs walk through the pages.

## What the demo shows

- **The display:** its fourth line alone, with the page name and the divider, and the page marker below it. The rest of
  the line stays empty.
- **The faceplate:** the names of the page types below the display, each under the place of its marker. The name of the
  selected page type is lit in the amber of the KLN 90B's demo (`#ffc233`), the others are white.
- **The knobs,** drawn like those of `KlnUnit.astro`. A click on the left half of a knob turns it one step
  counterclockwise, on the right half one step clockwise, and its grip is seen to turn. Enter and Space do the same.
- **The place of the knobs:** to the right of the display where the demo is wide enough, and below it, larger, where it
  is not. In the proportions of the unit they would be about 54 px wide on a phone, too small to tap.
- **The tree** of the page types below the faceplate, with the pages of the selected one, as in the KLN 90B's demo.

## Behavior

- The demo starts on NAV 1. Both knobs wrap around. Optional pages are dashed, with the note of the KLN 90B's demo.
- A page type comes back with the page last used in it, **except ACT, which always comes back on ACT 1**, as on the unit
  (`ActPage.tsx`: selecting ACT builds a new page).
- **The knob does not stop on USR 0:** the unit shows it in place of another USR page while there is no user waypoint.
  The demo walks USR 1 to USR 3.

## Not in the demo

The buttons below the names, CRSR, PULL SCAN, the pages behind a `+`, and any text of the manual.

## Approaches

1. **Share the common parts (chosen).** The state of the knobs, the tree and the halves of the knobs move to `shared/`,
   and each site draws its own faceplate. A fix is made once. The published demo of the KLN 90B changes inside and must
   look and work as before.
2. **Copy the KLN 90B's demo into the KLN 89 site and change it.** The KLN 90B's stays untouched, but every fix has to be
   made twice.
3. **One shared demo with options.** The faceplates have too little in common: two sides with the names around the knobs,
   against one display with the names below it.

## The Quickstart

`kln89/src/content/docs/getting-started/quickstart.mdx`: the title, one or two sentences and the demo, with its entry in
the sidebar. The package help-quickstart replaces the text.

## Constraints

- `shared/` keeps its rules: it imports nothing from a site and names no unit.
- The knobs do not move under the pointer when the tree opens a long page type (FPL): the tree is below them.
- Readable in the light and the dark theme, and usable from a phone up.
