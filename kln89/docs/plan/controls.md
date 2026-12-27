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

## Controls and display (`unit/controls-and-display`)

Made from `kln90b/src/content/docs/unit/controls-and-display.mdx`. Largely written anew inside the KLN 90B page's
sections: the unit has one pair of knobs, one cursor button and other buttons, and its screen is one page area
beside a column of status lines.

| Section of the KLN 90B page | For the KLN 89 |
| --- | --- |
| `#the-front-panel` | every control and its name (`vendor/kln89/kln89/src/HEvents.ts`; the drawing `kln89/src/components/KlnUnit.astro` of this repository) |
| `#the-screen`, `#the-status-line`, `#what-flashes` | the page area, the status column and what each of its lines shows, the page bar, the prompts, the place of the scratchpad messages (`vendor/kln89/kln89/src/Screen.ts`, `vendor/kln89/kln89/src/controls/StatusColumn.tsx`, `vendor/kln89/kln89/src/pages/MainPage.tsx`); the brightness that follows the light (`vendor/kln89/kln89/src/services/BrightnessManager.ts`) |
| `#selecting-a-page` with the page tree, pages with a plus sign, pages no knob reaches, pages that use the whole screen | one row of page types (`vendor/kln89/kln89/src/pages/PageTrees.ts`, `PageTreeController.ts`); the pages a button opens |
| `#page-pairs` | goes: there is one page |
| `#entering-data-with-the-cursor` and its subsections | the cursor and its look by the kind of field (`vendor/kln89/kln89/src/pages/CursorController.ts`, `vendor/kln89/kln89/src/controls/FieldLook.ts`); fields the knob changes at once and entries that take effect with ENT; **new:** fields that are changed with CLR; the mode field as a stop of the cursor is Modes of operation's, one sentence and the link |
| `#scanning` | the control; what the scan goes through is Waypoints and the database's |
| `#using-the-controls-in-the-simulator` | to check anew |

## Keyboard mode (`unit/keyboard-mode`)

Made from `kln90b/src/content/docs/unit/keyboard-mode.mdx`. Same function, other details: how it is entered and
shown (`vendor/kln89/kln89/src/services/KeyboardService.ts`, `vendor/kln89/kln89/src/controls/PageContainer.tsx`, `StatusColumn.tsx`), one
toggle instead of two (`vendor/kln89/kln89/src/HEvents.ts`). Simulator only box.

## Screens

Planned by the session after its research. Counterparts of the KLN 90B's screens keep their ids.

`pages/nav/home-nav-1` exists: NAV 1 on the way from KPDX to KSEA, the screen in the drawing of the unit on the home page. It has
no fields. If a page of this package shows it, as the KLN 90B's does, the package gives it its fields and `fields.mdx`; the
fields the hello screen had are in `git show 0178d83:kln89/screens/hello/nav-1/screen.ts`.

## Likely split

Keyboard mode as a package of its own.
