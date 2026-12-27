# Knob Demo of the KLN 89 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** An interactive demo of page selection on the KLN 89 site, on a bare Quickstart page, that shares its logic, tree and knob halves with the demo of the KLN 90B site.

**Architecture:** The state of the knobs, the DOM wiring, the clickable halves, the tree and their styles move from `kln90b/` to `shared/site/`. Each site keeps a `KnobDemo.astro` that draws its own faceplate and shows the page name in its own display. The KLN 89's demo is one DOM for both layouts; a container query puts the knobs beside the display or below it.

**Tech Stack:** Astro/Starlight, plain TypeScript and CSS, Vitest (from the submodules).

**Spec:** `docs/superpowers/specs/2026-12-27-kln89-knob-demo-design.md`

## Global Constraints

- Work on the branch `kln89-knob-demo`. Never push. Never change `vendor/`.
- `shared/` imports nothing from a site or `vendor/` and names no unit, comments included (`shared/rule.test.ts`).
- Site text says "the KLN 89", never "the KLN 89B", and does not name the KLN 90B. Comments may.
- American English; no counts of growing collections in prose; commit messages are plain sentences.
- Amber of the selected name: `#ffc233`. Other names on the faceplate: `#ececec`.
- The published demo of the KLN 90B looks and works exactly as before.
- Run independent checks at the same time, not one after the other.

## Review Focus

- ACT walked to a later page, left and selected again: it shows ACT 1, while NAV keeps its page (Task 1, Task 2).
- A fast double click: the knob turns two steps and no text is selected (Task 1).
- Space on a focused knob half: the knob turns and the page does not scroll (Task 1).
- A six-character name (`SET 12`, `FPL 25`): it fills the status column, and the divider does not move (Task 2).
- A window resized or a phone rotated mid-use: the layout changes, the selected page stays (Task 3, in the browser).

---

### Task 1: Move the common parts to `shared/`, with the KLN 90B demo on them

**Files:**
- Create: `shared/site/lib/knobDemo.ts`, `shared/site/lib/knobDemo.test.ts`
- Create: `shared/site/scripts/knobDemo.ts`, `shared/site/scripts/knobDemo.test.ts`
- Create: `shared/site/components/KnobHalves.astro`, `shared/site/components/KnobTree.astro`, `shared/site/styles/knob-demo.css`
- Modify: `kln90b/src/components/KnobDemo.astro`, `kln90b/src/lib/knobDemo.test.ts` (import path only), `shared/README.md`
- Delete: `kln90b/src/lib/knobDemo.ts`

**Interfaces (produces):**

```ts
// shared/site/lib/knobDemo.ts: the moved module; Knob, KnobState, TreePage, TreeType, initialState, turn, statusName
// and treeView keep their names and signatures, with KnobPageGroup in place of PageGroup
export interface KnobPageGroup {
	name: string;
	pages: string[];
	optional?: string[];
	/** The page type comes back on its first page, not on the page last used in it */
	startsOver?: boolean;
}

// shared/site/scripts/knobDemo.ts
export interface KnobDemoOptions {
	tree: KnobPageGroup[];
	/** The index of the page type shown first */
	start: number;
	/** Shows the page in the site's display: at the start and after each turn */
	show(page: string, type: number): void;
}
export function mountKnobDemo(root: Element, options: KnobDemoOptions): void;
```

`mountKnobDemo` finds in `root`: `.kln-knob-hit` with `data-knob` and `data-dir`, `[data-grip="outer|inner"]`, `[data-label]` in knob order (gets `is-current`), `.kln-tree` and `[data-live]`.

- `KnobHalves.astro`, inside a site's `<svg>` in a group translated to the knob center. Props: `outer`, `inner` (radii of the halves), `outerArrow`, `innerArrow` (radii of the arrows), `id` (prefix of its marker's id), `side?: string`. Labels: `Left outer knob, clockwise` with a side, `Outer knob, clockwise` without.
- `KnobTree.astro`: the `ul.kln-tree` and the live region. Prop: `label` (the list's `aria-label`).
- `knob-demo.css`: the present styles of `.kln-knob-svg`, `[data-grip]`, `.kln-knob-hit`, `.kln-knob-arrow`, `.kln-tree` and `.kln-knob-note`, without `:global`. Both components import it.

- [ ] **Step 1: Record the KLN 90B demo as it is.** On the dev server (`kln90b-dev`, port 4400), at 1280 and 375 px wide: a screenshot, and a dump of `getBoundingClientRect()` and the computed `color`, `fill`, `font`, `margin`, `padding`, `border` and `opacity` of every element in `.kln-knobdemo`, saved to the scratchpad.
- [ ] **Step 2: Write the failing tests of the logic** in `shared/site/lib/knobDemo.test.ts`, over a small tree of its own: `A` (`A 1` to `A 3`), `B` (`B 1`, `B 2`, `startsOver`), `C` (`C 1`):
  - both knobs wrap at both ends;
  - A turned to `A 3`, outer +1, outer −1 → `A 3`;
  - B turned to `B 2`, outer +1, outer −1 → `B 1`, and the same with outer −1, outer +1;
  - inner turns on B itself still reach `B 2`;
  - `turn` leaves the state it was given unchanged, also when it leaves B.
- [ ] **Step 3: Write the failing tests of the wiring** in `shared/site/scripts/knobDemo.test.ts`, with `// @vitest-environment happy-dom` and a minimal DOM built in the test:
  - mounting calls `show('A 1', 0)`, lights only label 0 and lists the pages of A alone;
  - two clicks on inner/+1 → `show` last called with `A 3`, and the inner grip has `rotate(24deg)`, the outer none;
  - `mousedown` with `detail: 2` is `defaultPrevented`, with `detail: 1` it is not;
  - `keydown` of `Enter` and of `' '` each turn one step and are `defaultPrevented`; `Tab` does neither;
  - the live region holds the page name without padding.
- [ ] **Step 4: Run them and see them fail:** in `kln89/`, `node generator/run.mjs --project shared`. Expected: FAIL, modules not found.
- [ ] **Step 5: Move the code.** `git mv` the logic, add `startsOver` to `turn`, extract the wiring, the components and the styles, and rebuild `kln90b/src/components/KnobDemo.astro` on them. The faceplate, the knob drawing, the status strip and the crop stay in the site.
- [ ] **Step 6: Run the tests,** at the same time: `node generator/run.mjs --project shared` in `kln89/`, and `node generator/run.mjs --project unit --project shared` in `kln90b/`. Expected: PASS, with `kln90b/src/lib/knobDemo.test.ts` changed in its import only.
- [ ] **Step 7: Compare the KLN 90B demo with Step 1** at both widths. Expected: no difference in the dump apart from the added marker element, and clicks, Enter and Space work on both sides.
- [ ] **Step 8: Name the new parts in `shared/README.md`** (the list of `site/`) and commit: "Move the common parts of the knob demo to the shared code."

### Task 2: The page tree of the KLN 89's demo

**Files:**
- Create: `kln89/src/lib/knobDemo.ts`, `kln89/src/lib/knobDemo.test.ts`, `kln89/generator/test/knobDemo.capture.test.ts`

**Interfaces:**
- Consumes: `KnobPageGroup`, `initialState`, `turn`, `statusName` from `shared/site/lib/knobDemo.ts` (relative import, as in the site's other modules that tests load); `pageTree`; `PAGE_TYPES`, `STATUS_COLUMNS`, `pageBarColumn` from `display.ts`.
- Produces: `demoTree: KnobPageGroup[]` (`pageTree` without `USR 0`, with `startsOver` on ACT), `START: number` (the index of NAV), `statusCells(page: string): string` (the page name padded to the status column).

- [ ] **Step 1: Write the failing unit tests:**
  - the names of `demoTree` equal `[...PAGE_TYPES]`;
  - the USR pages are `['USR 1', 'USR 2', 'USR 3']`, and `pageTree` still has `USR 0`;
  - only ACT has `startsOver`;
  - the start page is `NAV 1`;
  - `statusCells('NAV 1')` is `'NAV 1 '`, `statusCells('SET 12')` is `'SET 12'`, and every page of the tree gives exactly 6 characters.
- [ ] **Step 2: Write the failing capture test** against the unit, booted with a flight plan as in "has the pages of ACT for an airport" of `pageTree.capture.test.ts`. The same turns go to the unit and to the demo, and both must show the same literal page:
  - from NAV 1: inner +2, outer +1, outer −1 → `NAV 3`;
  - from ACT 1: inner +2 → `ACT 3`; outer +1, outer −1 → `ACT 1`;
  - from NAV 1, outer +1 eleven times → `NAV 1`, past OTH and APT.
- [ ] **Step 3: Run both and see them fail,** at the same time: `node generator/run.mjs --project unit knobDemo` and `node generator/run.mjs --project capture knobDemo`.
- [ ] **Step 4: Write the module, run both again.** Expected: PASS.
- [ ] **Step 5: Commit:** "Add the page tree of the KLN 89's knob demo, held against the unit."

### Task 3: The demo and the bare Quickstart

**Files:**
- Create: `kln89/src/components/KnobDemo.astro`, `kln89/src/content/docs/getting-started/quickstart.mdx`
- Modify: `kln89/astro.config.mjs` (`{ label: 'Quickstart', slug: 'getting-started/quickstart' }` under Getting started), `README.md` (the knob demo of both sites), `kln89/docs/plan/help-quickstart.md`

**Interfaces:** consumes everything above.

**Decisions:**
- **Display:** a window with the look of `KlnUnit.astro`'s around a `.kln-screen` with `--top: 135` and `--h: 65`: the fourth row and the page bar. In it the status cells, `|`, and a `.kln-page-bar` whose `--bar` is `pageBarColumn` of the type. `--kln-lit` is set as in `KlnUnit.astro`.
- **Names:** `.kln-page-types` below the window, each a `data-label` at its `--bar`, `#ececec`, `is-current` `#ffc233`.
- **Knobs:** an SVG with the circles, gradients and radii of `KlnUnit.astro` (outer 59, inner 37), the grips as `data-grip` rings over a still shading, `KnobHalves` on top. Ids start with `kln-knobdemo-`.
- **Layout:** the demo is at most 40rem wide and a size container. From 30rem on: display and names on the left, knobs 9rem wide on the right. Below: knobs 11rem wide, centered under the names.
- **Before the script runs** the HTML already shows NAV 1, its marker and its lit name, from `START`.
- **Below the faceplate:** `KnobTree` and the note "Dashed pages exist only in some installations."
- **Quickstart text,** all of it, with the title `Quickstart` and the description `Try how the knobs of the KLN 89 select a page.`: "Turn the knobs: the outer knob selects the page type, the inner knob the page within it. The marker at the bottom of the screen stands above the name of the selected page type; the name lights up in this demo only."

- [ ] **Step 1: Write the component and the page,** and add the sidebar entry.
- [ ] **Step 2: Build both sites at the same time** (`npm run build` in `kln89/` and in `kln90b/`). Expected: both succeed.
- [ ] **Step 3: Check it in the browser** (`kln89-dev`, port 4401), dark and light, at 1280, 768, 375 and 320 px:
  - no horizontal scroll, no overlapping names, the knobs beside the display or below it by the 30rem rule;
  - the marker stands centered above the lit name for APT, NAV and OTH (centers within 1 px);
  - every step of the outer knob moves name, marker, page name and tree together, and the divider stays in place from `NAV 1` to `SET 12`;
  - the knobs do not move when FPL opens its pages;
  - a resize from wide to narrow keeps the selected page;
  - each half of the inner knob is at least 44 px wide on a phone;
  - Tab reaches the halves with a visible focus, and Enter and Space turn them.
- [ ] **Step 4: Update the documents.** `README.md`: the knob demo exists on both sites and its common parts are in `shared/`. `help-quickstart.md`: the demo is built, the Quickstart is a bare test page whose text the package writes from the KLN 90B's page, and it gets its derivation record then.
- [ ] **Step 5: Run the full tests of both sites at the same time** (`npm run screens:test`), then commit: "Add the knob demo of the KLN 89 on a bare Quickstart page."
