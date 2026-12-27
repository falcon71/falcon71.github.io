# Aircraft developer section: specification and style guide

This document says what the aircraft developer section of the site is and how it is written. It stands beside
[style-guide.md](style-guide.md), the guide of the pilot's manual, and replaces that guide's sections 2, 3 and 7 to 17
for the pages of this section. Sections 4 (roles and the copyright wall), 5 (bugs), 18 (site) and 20 (license) of the
pilot guide hold here unchanged; section 3 below says what the wall means for this section.

Read both before you write, coordinate or review a page of the section.

---

## 1. What the section is

The section tells an aircraft developer how to put the simulated unit into an aircraft: how to load it, configure it,
bind its controls and read its outputs. It describes the integration in the simulator, not the unit. What the unit
does for a pilot is the pilot's manual's business, and a developer page links there instead of explaining it.

Each unit has its own section. The kln90b repository is a monorepo with the KLN 89 beside the KLN 90B, and the two
units do not have the same variables, events, paths and configuration keys. A page of the KLN 90B section therefore
never mentions the KLN 89, and no page is shared.

The KLN 89's section is written by this guide, with the differences of
[kln89-house-rules.md](kln89-house-rules.md), section 7: while the KLN 89 answers to names of the KLN 90B, its pages
give those names, and one page of it compares the two units.

The contributor pages (building from source and the like) stay on the kln90b wiki. So does the wiki page "Aircraft
using the KLN 90B".

## 2. The reader

An aircraft developer who knows the simulator's SDK: panel.cfg, panel.xml, model behaviors, SimVars, LVars, H and K
events, and, where a page needs it, JavaScript and the MSFS Avionics Framework. Explain none of that.

**The developer does not read. They scan.** They arrive with one question ("which variable drives the TO/FROM
flag?"), want the name, the type and the values, copy them and leave. They read a second paragraph only when their
integration does not work. Every rule in sections 5 and 6 follows from this.

## 3. Sources and the wall

The wall of the pilot guide's section 4 holds for every role, without exception. Nothing in this section needs a
real manual, so here it is stricter in practice: **no role consults the real manuals for this section**, neither the
pilot's guide nor the installation manual. A reviewer checks a page against the code and nothing else.

**Sources, in this order:**

1. **The code in `vendor/kln90b`** at the pinned commit. As of this writing the parts that matter are `cfg/panel.xml`
   (the sample configuration), `kln90b/HEvents.ts`, `kln90b/LVars.ts`, `kln90b/settings/KLN90BPlaneSettings.ts` (the
   panel.xml parser: every key, its allowed values and its default), the code that writes the SimVars, `resources/`
   (the package layout) and the "Aircraft developers" part of `README.md`. The pin move that follows the monorepo
   change corrects these paths here.
2. **The kln90b wiki**, cloned at `E:\msfs\kln90b.wiki`: the pages under "Aircraft developers" in `_Sidebar.md`.
   They are the model for structure and tone (section 5) and the source of the aircraft-side snippets (section 7).
   The wiki can lag the code. Where the two disagree, the code is right. This section supersedes the wiki's
   developer pages, which are no longer updated (maintainer, 2026-12-14); a wiki statement the code does not bear
   out is simply left out, never filed.
3. **The public SDK and Avionics Framework documentation**, for the names and units of the simulator's own SimVars
   and events. A page links the documentation of the 2024 simulator: for the Avionics Framework the addresses with
   `/2024/` in the path, because the ones without it are the outdated documentation of 2020 (maintainer, 2026-12-16).

**What a writer must not carry over from the code.** Many comments in the code describe the real unit and cite
the real manuals: page numbers ("3-29"), connector pins, ARINC labels, "Real unit:" notes, "appendix A of the
manual". None of that goes onto a page. A writer takes from a comment what the simulation does and how the aircraft
talks to it, and leaves the rest. kln90b issue numbers in comments (`#453`) are not carried over either.

**The real unit** is mentioned only where it tells the developer what to build, in one clause, as the code or the
wiki states it: "simulates an unfiltered digital signal; for a mechanical CDI use `GPS WP CROSS TRK` instead."
Never explain real avionics wiring for its own sake.

## 4. Derived from the code

A name typed from memory is wrong sooner or later, and the developer who copies it loses an evening. So:

- **Lists are generated, never typed.** The H events, the LVars, the SimVars the unit writes, and the panel.xml keys
  with their allowed values and defaults are extracted from the pinned code by a script into committed files, and the
  pages show those files. `kln90b/generator/hardware-files.mjs` is the precedent. The site build reads only the
  committed files, as it does for the screens.
- **Or written by hand and checked against the generated list.** Where a list's entries are sections with prose
  (a heading per entry, section 6), the sections are written in the page like any other text, because a heading a
  component draws reaches no table of contents, and prose in a data file can carry neither code formatting nor
  links. The build then checks the page against the generated list: one section per name, none extra, in the
  list's order, and the generated facts of each entry (values, default) exactly as generated. The panel.xml keys are
  written this way (maintainer, 2026-12-14).
- **`cfg/panel.xml` is shown as committed**, whole and unedited, comments included. It is the one place where
  comments from the code reach a page.
- **A generator fails rather than drops.** When the code declares a name in a form the script does not foresee, the
  script stops; it never writes a shorter list.
- **Every name in hand-written text is checked.** A check run with the build fails on any `L:KLN90B_…`,
  `H:KLN90B_…` or panel.xml key in the section that the pinned code does not have. This is what makes it safe for
  a topic page to repeat a name (section 5, "Self-sufficient").
- **What cannot be generated is read from the code**, never from the wiki alone: units, ranges, sign conventions,
  what a key switches on or off, which keys depend on each other. The writer gives the coordinator the file and
  function behind each such fact, and the reviewer checks it there.
- **Undocumented keys stay out.** `TakeHomeMode`, which the parser reads, and the debug mode, a constant in the
  parser at the pin, are unsupported and appear on no page and in no generated list; the generator leaves them out by
  name, so that a new key still stops it (maintainer, 2026-12-14).
- **Deprecated names** stay in the generated lists, marked deprecated with the replacement. Outside those lists
  they appear only in a version history (section 6).

The scripts and the check are built by the package that writes the section and are described in
`kln90b/generator/README.md`. After a pin move they are rerun (pilot guide, section 19): a changed generated file
says which pages to look at.

## 5. Tone and length

This is the rule the section stands or falls on. Developers skip documentation that reads like documentation.
A writer's instinct, and a language model's above all, is to add: an introduction, the background, the reasoning,
every edge case, a summary. Each addition buries the one line the developer came for. **When in doubt, leave it
out.**

- **The test for every sentence:** would a developer integrate the unit wrongly, or lose time, without it? If not,
  cut it. That a fact is true, interesting, or cost effort to find is no reason to keep it.
- **Length follows from the test, not from a limit.** A page may be longer than the wiki page it replaces where
  that makes the integration clearer. It may also be two sentences, as the wiki page "RMI" is, and that is then the
  right length.
- **Start with the answer.** At most one short paragraph stands before the first code block, table or binding, and it says
  what the page is for only if the title does not. No "This page describes", no overview, no motivation. The one
  exception is a page whose sections are alternatives: it opens with one sentence that says so and names them, so that
  the developer picks one and does not implement all (Autopilot; maintainer, 2026-12-15).
- **Name, type, unit, range, direction.** That is what a developer copies, and it must be exact: "`L:KLN90B_XTK`,
  NM, positive = fly left." Enum values are listed with their meaning. A boolean says what `true` means.
- **Imperative, second person, present tense.** "Bind the switch to `H:KLN90B_ApprArm_Push`." No "please", no
  "simply", no "note that", no "it is recommended that".
- **Fragments are fine** in tables, lists and comments of a code block. Full sentences in prose.
- **Self-sufficient.** A topic page carries everything its task needs: every variable with its type and values, every
  key that must be set. The developer does not have to open the reference pages to finish. Linking to them is
  welcome; depending on them is not.
- **State the dependency, not the feature.** "`AppArmSwitchInstalled`: required for APT 8." The page name links
  itself to the pilot's manual; do not say what the page is for.
- **Understandable before short.** Brevity means leaving out what the developer does not need, never squeezing what
  they do need into one sentence. A sentence carries one statement about one thing. "ARM, ACTV, OBS and LEG need
  `Output.WriteGPSSimVars` `true`, the default (OBS and LEG not with `LegObsSwitchInstalled`); MSG and WPT do not" had
  to be read several times; it is three sentences. Split a sentence that joins two subjects with a semicolon, that
  puts an exception in parentheses, or that ends in "do not" and leaves the reader to work out what. If a shorter wording must
  be read twice, the longer one is right. Tables stay as terse as they are (maintainer, 2026-12-15).
- **Say what is, in full.** "The `L:KLN90B_` outputs are always written, regardless of `Output.WriteGPSSimVars`", not
  "the `L:KLN90B_` outputs do not" (maintainer, 2026-12-15).
- **A distance in meters has its value in NM behind it**, in parentheses: "4,630 m (2.5 NM)". The SimVar is in meters, and the
  developer thinks in NM (maintainer, 2026-12-27).
- **Say what the output does, not what the aircraft's system must do with it.** "`GPS WP CROSS TRK` is 0 while navigation is
  flagged", without "disengage the autopilot then": that depends on the autopilot the aircraft simulates. What an output can be
  used for may be said, because an output with an unfamiliar name is of no use without it (maintainer, 2026-12-27).
- **An LVar that changes a key at runtime gets a sentence**: what the aircraft can do with it and what each value
  does, not "At runtime `L:KLN90B_HeadingInput`, `true` = on" (maintainer, 2026-12-15).
- **Requirements are always stated** ("needs `Input.HeadingInput`"). **Defaults are stated on the panel.xml page only**:
  in the sentences of a topic page they are one more thing to read past, and the key links to its entry there
  (maintainer, 2026-12-15).
- **Nothing about the inside.** How the unit computes a value, how its classes are built and why it was designed
  that way are the contributor's concern. The exception is behavior of an output that the developer must
  compensate for ("the values can jump; smooth them in the autopilot").
- **No history in the text.** The text describes the current release. "Since version", "was removed in" and what
  the unit used to do belong in the page's version history (section 6) and nowhere else.
- **What few developers will ever notice stays out of the text.** A behavior that touches a rare integration does
  not pass the test above. If it changed in a release, the version history is its place; if it never changed, it
  is left out.
- **No promises and no requests.** No "more will follow", no "drop me a message if you miss a variable". The
  Contact page of the manual exists; link it once, on the overview.
- **American English.**

### What a page does not contain

An introduction that repeats the title. A summary. A list of what the page will cover. An explanation of an SDK
concept. A description of what the pilot sees. Reasons nobody asked for. An alternative the developer has no use
for. A case that needs a failure or a misconfiguration to occur (that is troubleshooting, section 6). A sentence
that says in prose what the code block beside it already says.

## 6. Anatomy of a page

- **Front matter:** `title`, a noun as the wiki has it ("Autopilot", "CDI/HSI", "panel.xml"), and `description`, one
  sentence for the search results.
- **The body** in the order a developer needs it: what to do (code, table or binding), then the values, then what
  silently goes wrong.
- **Headings** in sentence case, named for what the developer looks for: the thing ("Roll steering", "TO/FROM
  flag") or the task ("Detecting the package"). A short page has none.
- **The caution box.** One kind of box, for what breaks without an error: a setting that silently disables
  something, a SimVar that looks right and is not ("`GPS WP BEARING` is tuned for the default autopilot; do not
  drive an RMI with it"). One or two sentences. Not for emphasis, and not for what the developer notices at once
  anyway.
- **Troubleshooting**, where a page needs it, is its last section: one line per entry, symptom first as the
  developer sees it, then the cause and the fix. "MOD 1 ignores ENT: `LegObsSwitchInstalled` is true; bind the
  external switch." Only symptoms that follow from a condition in the code. This is where the detail goes that
  section 5 keeps out of the main text, and it stays as terse.
- **Version history**, where a page has one, comes after everything else ("Version history" below).

### Forms

- **Tables** for anything with a name and properties: variables (name, type and unit, values, meaning), bindings
  (control, event). A table cell holds a fragment, not a paragraph, and a table is used only while its rows fit the
  page without horizontal scrolling.
- **A heading per entry** where the entries of a reference list carry more than a table can hold readably, as the
  panel.xml keys do: the name as a plain heading (not in code formatting), so that each entry is linked and listed
  in the page's table of contents; then the values and the default, each on a line of its own in a fixed form, the
  same for every entry; then the meaning in prose. A table of such entries needed scrolling sideways to read and was
  unusable (maintainer, 2026-12-14).
- **The unit's own names, the simulator's names.** Every name with the unit's prefix (`H:KLN90B_…`,
  `L:KLN90B_…`) is unfamiliar and gets such a section on its reference page, with links. The simulator's own
  SimVars and K events need no explanation, because the SDK documents them: the reference page lists them by name,
  generated, with no other column (maintainer, 2026-12-14). A topic page still says what its task needs of them.
- **Code blocks** are complete enough to paste and no longer: the element with its parents for XML, the lines that
  matter for JavaScript. Every block has its language, and a block that goes into a file has the file's name as its
  title (`panel.cfg`, `panel.xml`), for the developer who skims the page and reads no prose (maintainer, 2026-12-14).
  The name is the one the file has in the aircraft: `panel.xml`, not `cfg/panel.xml`. Long lines wrap with their
  indent kept (`wrap` and `preserveIndent`), so that the developer does not scroll sideways. A placeholder the developer must replace is written in
  capitals and named once under the block (`YOUR-UNIQUE-PACKAGE`).
- **Lists** for steps (numbered, one action each) and for conditions. No nested lists.
- **Prose** only for what the forms above cannot carry, in paragraphs of one to three sentences.
- **Screens** of the unit are rare here. Show one only where the developer must recognize a state to test the
  integration (the Self Test page drives every output). It is generated and shown by id like any other.
- **No drawings** unless a signal's sign or geometry cannot be said in a line.

### Bugs of the simulator

A bug of the simulator that makes a name on the page useless is marked where the page claims the name works: an
asterisk behind the name, and right under the table or the list a note with what happens and the link to the report on
the simulator's developer support forum, so that the developer can see for themselves whether it is fixed. Every page that
claims it carries the note. It is not filed at kln90b (maintainer, 2026-12-16: `GPS WP NEXT ID`).

### Version history

A developer skims it for two reasons: something behaves differently than it did, or they want to know what a new
release lets them add. It also keeps the main text short, because a change that few developers notice is recorded
here instead of there.

- **Only on a page whose topic changed.** A page gets the section when a release changed something on its topic,
  and not before. No empty section, and no entry that says nothing changed.
- **The last section of the page**, headed "Version history", newest release first. Each release that changed the
  topic is a list item that starts with the version in bold (**2.3.0**), followed by one fragment per change, each
  beginning with Added, Changed, Removed, Deprecated or Fixed.
- **Releases only, from 2.0.0 on.** The versions are the release tags of the kln90b repository (`v2.1.0`,
  `v2.2.0`); pre-release tags (`v2.3-b1`) get no entry, and a change that first appeared in a pre-release is listed
  under the release that shipped it. Version 2.0.0 is the baseline: the first possible entry is the release after
  it, and the 1.x line is not covered. The history is written retroactively for the releases that already exist.
- **What gets an entry:** anything that an aircraft integrated against the earlier release would meet. A new,
  renamed, removed or deprecated key, variable or event; a changed default, unit, range or sign; an output that
  behaves differently; a new capability the developer can use; a fixed bug that an aircraft may have worked around.
  Not an internal change with no effect at the interface, and not a change the pilot sees but the aircraft does not.
- **The test of section 5 is relaxed here, the form is not.** An entry may record what only a few integrations
  meet. It is still one fragment with the exact name: "Changed: `GPS APPROACH MODE` is 3 on the Self Test page."
  A change that needs more than a line gets its explanation in the main text and a fragment here.
- **Derived from the tags, never from memory.** The source is the difference between two release tags in
  `vendor/kln90b` (`git diff v2.1.0 v2.2.0 -- <files>` and the log between them) for the files the page was written
  from. For the reference pages, the difference between the generated lists at the two tags is the history. A
  version note on the wiki ("beginning version 2.3") is a pointer to check, not a source.
- **The pin may be ahead of the last release.** The text describes the pin. A change that no release tag contains
  yet gets its entry when the pin moves to the release that ships it.
- **A release adds entries as part of following it** (pilot guide, section 19): for each page, the session reads
  the difference to the previous release tag and adds an entry where the topic changed.

### Notation

- Names exactly as the code and the SDK write them, in code formatting, with their prefix: `L:KLN90B_MsgLight`,
  `H:KLN90B_ENT_Push`, `K:GPS_OBS`, `GPS OBS ACTIVE`. H event names in the code have no prefix; the pages add `H:`.
- panel.xml keys by their path from `<Instrument>`, with dots: `Input.ExternalSwitches.AppArmSwitchInstalled`. Where
  the surrounding text has just named the parent, the last element alone will do.
- Values as written in the file or the variable: `true`, `RS232`, `0`. Units as the SDK names them.
- Pages of the unit as the pilot guide writes them (section 12 there): APT 8, SET 10. They link themselves.
- Paths with forward slashes, as panel.cfg takes them.

## 7. Snippets

A snippet is code the developer puts into the aircraft: a panel.cfg entry, a panel.xml fragment, a model behavior, a
script that reads the flight plan.

- **No cut-down panel.xml.** The developer starts from the whole sample and adapts it to the aircraft. A page that
  needs the developer to write a panel.xml shows the whole sample (`<PanelXml />`), also when another page shows it
  too: it is generated and cannot go stale (maintainer, 2026-12-14). The unit runs without a panel.xml, on the
  defaults, but no page offers that as a setup.
- **A panel.xml fragment is cut from `cfg/panel.xml`**, with its parent elements, not written anew. Only a topic page
  shows one, for the keys of its task.
- **Aircraft-side code comes from the wiki or the kln90b README**, where the maintainer has written and tried it. A
  writer checks every name in it against the code and otherwise leaves it as it is, credits included ("code kindly
  provided by…").
- **A writer invents no snippet.** An agent cannot run code in the simulator. Where a page needs a snippet that
  exists nowhere, the writer drafts it, marks it for the coordinator, and the maintainer tries it in the simulator
  before it is published. A script of an instrument can also be tried by the coordinator, in the running simulator through
  its debugger, once the maintainer has started the simulator and agreed. It is tried in another instrument than
  the unit: in the unit's own page it finds the unit's own objects and works whatever is missing (2026-12-16).
- **No snippet the maintainer cannot try either.** Where a snippet would need assets or a source package of the
  aircraft (a sound.xml entry needs sound files and the aircraft's sound project), the page gives the names the unit
  uses and links the SDK documentation for the rest (maintainer, 2026-12-14).
- Comments inside a snippet follow section 5: only what the developer must change or must not change.

## 8. Words

- **The unit** is "the KLN 90B", then "the unit". The developer's side is "your aircraft".
- Pilot-visible things (pages, modes, switches, annunciators) take the terms of the pilot guide's word list, so that
  a developer who follows a link finds the same word. A code name that differs is given in code formatting beside
  it, once.
- **Makers and products.** The rule of the pilot guide (section 3, no trademarks) holds for the section's own prose.
  Three things are exempt: the simulator, its SDK and the Avionics Framework; a community project the page links
  to, named as the wiki names it; and whatever the committed `cfg/panel.xml` says in its comments, because that
  file is shown unedited.
- No glossary entries and no `<Term>` tooltips for developer terms.

## 9. Structure

The section is a major chapter of the site, "Aircraft developers", in the sidebar after the manual's chapters, with
its pages in `kln90b/src/content/docs/developers/`. Like every chapter it has a hidden overview page (pilot guide,
section 17).

The pages follow the wiki's developer pages, one topic per page, so that a developer finds each from the sidebar
without reading another first. The starting outline, which the coordinator's plan refines:

| Page | Holds |
| --- | --- |
| Adding the unit to an aircraft | The minimum that makes it appear: the panel.cfg entry and the smallest panel.xml. From the kln90b README. |
| panel.xml | The committed sample, then every key with values, default and effect. |
| Controls | The H events, generated; the writable LVars for hardware. |
| Variables | Every LVar and every SimVar the unit writes, generated. The complete lists. |
| CDI/HSI · RMI · Autopilot · External annunciators · Flight plan | One topic each, as on the wiki. |
| Hot swapping · Package detection · Bundling the unit with your aircraft | As on the wiki; the wiki's combined page is split, because the two tasks have different readers. |
| Altitude alert sound | The sound.xml entries and the volume variable, now spread over comments. |
| Failures | What the developer declares so that a part can fail, and the variables that say an output is silent. What a failure does for the pilot is in the pilot's manual. |
| 3D models | Links to ready-made models. |

Rules for the structure:

- **A page per topic, not per mechanism.** "CDI/HSI" holds the SimVars, the LVar and the caution together, because
  that is one job for the developer.
- **Short pages are right.** A page of two sentences is not merged into another to look fuller.
- **The reference pages are complete, the topic pages selective.** panel.xml, Controls and Variables list
  everything; a topic page names only what its task uses.
- **External hardware stays in Help**, for pilots with hardware. Its event files and the Controls page are generated
  from the same source, so they cannot disagree.
- **The pilot's manual does not change its rules.** It still names no key, no variable and no event (pilot guide,
  sections 2 and 3). An Availability box there may link to this section's overview, and nothing more specific.
- **Links** from this section into the pilot's manual are welcome and are one line. Links to kln90b source files on
  GitHub are allowed on the reference pages, as the source of each list; they are checked at every pin move.

## 10. Work and review

The section is written in packages like the manual, by the same roles, started by the coordinator
(`docs/coordinator-prompt.md`). The coordinator gives each writer this guide, the pilot guide's sections 4 and 5, the
wiki page its page replaces, and where in the code to look.

Review has two separate passes, by separate reviewers:

1. **Facts.** Every name, type, unit, range, default and dependency against the pinned code; every snippet's names
   against the code; every entry of a version history against the difference between its release tag and the one
   before. A fact the reviewer cannot find in the code is a finding.
2. **Cuts.** A reviewer who has read section 5 marks every sentence a developer would not miss. The writer removes
   each one, moves it to the version history where it records a change, or says which integration error it
   prevents. This pass never proposes additions, and it never
   shortens a sentence by joining it with another or by dropping the words that make it clear: it cuts statements, not
   readability, and it also marks every sentence that had to be read twice, with the split that mends it (maintainer,
   2026-12-15).

Where the code contradicts itself, the finding is a kln90b bug and goes the way of
the pilot guide's section 5: filed by the coordinator once the maintainer approves, without a word about this site.
The page describes the code as it is, with the hidden `kln90b#NN` comment.

## 11. Checklist

Before a writer hands in a page:

- [ ] No real manual read; no page number, pin, label or "Real unit" note taken from a code comment.
- [ ] The page starts with the code, table or binding; at most one short paragraph before it.
- [ ] Every sentence passes the test of section 5; nothing from "What a page does not contain".
- [ ] Every variable with type, unit, range and direction; every key with values and requirement, its default on
      the panel.xml page only.
- [ ] Every sentence understood on the first reading; one statement each.
- [ ] Lists generated, `cfg/panel.xml` shown as committed, no name typed from memory.
- [ ] Every hand-written fact traced to a file and function, reported to the coordinator.
- [ ] Snippets from the wiki, the README or `cfg/panel.xml`; a new one marked for the maintainer's test.
- [ ] Nothing about the KLN 89, no promise, no request; no history outside the version history.
- [ ] A version history only if a release changed the topic: releases from 2.0.0 on, no pre-releases, every entry
      read from the difference between two release tags.
- [ ] `npm run build` in `kln90b/` passes, the name check included.
