# KLN 89 manual: house rules

The KLN 89 manual and its aircraft developer section are written by the rules of the KLN 90B's:
[style-guide.md](style-guide.md) for the pilot's manual, [developer-style-guide.md](developer-style-guide.md) for the
developer section, and [coordinator-prompt.md](coordinator-prompt.md) for the work. This document says what is
different for the KLN 89 and nothing else. Where it is silent, those three hold as they are written. Read it with
them before you write, coordinate or review anything of the KLN 89 site.

The maintainer set these rules on 2026-12-18. The plan of the manual is in `kln89/docs/manual-plan.md`.

---

## 1. Reading the guides for the KLN 89

The guides name the KLN 90B and its paths. For the KLN 89 read them with these changes:

| The guides say | For the KLN 89 |
| --- | --- |
| the KLN 90B | the KLN 89 (section 2) |
| `kln90b/` (the site, its pages, screens, generator, glossary, sidebar) | `kln89/` |
| `vendor/kln90b` | `vendor/kln89`, the monorepo: the unit is in `vendor/kln89/kln89`, the code it shares with the KLN 90B in `vendor/kln89/klncore` |
| `kln90b/docs/manual-plan.md`, `kln90b/docs/plan/` | `kln89/docs/manual-plan.md`, `kln89/docs/plan/` |
| `/kln90b/…` in links | `/kln89/…` |
| a branch `manual-<package>` | `kln89-manual-<package>` |
| the labels `bug` and `KLN 90B` | `bug` and `KLN 89` (section 5) |

**The copyright wall holds in full** (style guide, section 4; `CLAUDE.md`, "Roles"). A writer or a researcher never
reads a real KLN manual or anything derived from one, of either unit. The coordinator and the reviewers find the real
KLN 89 guide and Claude's index of it through the same pointer as the KLN 90B's (this repository's Claude memory,
`reference-library-pointer`; the index's `README.md` names the KLN 89 files). Nothing from them reaches this
repository, an issue or a writer.

**A writer's sources for the KLN 89:**

- The code and the tests in `vendor/kln89/kln89` and `vendor/kln89/klncore`, with `kln89/docs/architecture-brief.md`,
  `kln89/docs/architecture.md` and `kln89/docs/testing.md` of the submodule as guides to them.
- The simulated unit through the generator of `kln89/`.
- The KLN 90B manual of this repository, as the text to start from (section 3). It is a source of wording, never of
  facts.

**Not a writer's source:** every other file of the submodule's `docs/` folders (`features.md`, `decisions.md`,
`roadmap.md`, `font.md`, the trainer record and its data, the designs and plans under `superpowers/`), which
paraphrase the real guide; the text of kln90b issues; the wiki's pages, which describe the KLN 90B; and
`vendor/kln89/kln90b`, the other unit's code. For the developer section, section 7 names two more documents.

**The KLN 90B is not the specification of the KLN 89.** A sentence copied from the KLN 90B manual is a statement
about another unit until someone has found it in the KLN 89's code. This is the mistake the method invites, and the
research and the review of every package are built to catch it (section 8).

**The real KLN 89 guide repeats statements that are true only of the KLN 90B** (maintainer, 2026-12-18: it was
evidently made from the KLN 90B's guide). A reviewer who finds the guide and the code in disagreement checks first
whether the guide's statement is such a leftover. If it is, the code is right and nothing is filed.

## 2. The name of the unit

The unit is a KLN 89B. Pilots call it the KLN 89, and a plain KLN 89 may be simulated one day. **The site calls it
"the KLN 89", without the B** (maintainer, 2026-12-18): in titles, running text, descriptions, field explanations,
the footer, image labels and the developer section.

The B stays in three places:

- **A depiction of the unit.** The faceplate of the drawing prints `KLN 89B TSO` (maintainer, 2026-12-18).
- **Text the unit shows.** A screen is generated and shows what the unit shows; text quoted from it is quoted as it
  is.
- **Names from the code:** `KLN89B.scss`, a class name, a font family. They are names, not prose.

The manual does not explain the two models. What a unit can do beyond visual flight is a matter of how it is
installed in the aircraft, and the manual describes it that way, in the Availability box (style guide, sections 3
and 11).

**The other unit is not named.** The KLN 89 manual does not mention the KLN 90B, and the KLN 90B manual does not
mention the KLN 89. The maintainer set one exception, the page "Differences from the KLN 90B" of the developer
section (2026-12-18). The borrowed names make these further places necessary, and there are no others:

- **A name of the KLN 90B that the KLN 89 answers to** (an event, a variable, a path) is given as the name it is,
  wherever a page needs it: in the developer section and on External hardware. A name is no mention of the unit.
- **Adding the unit to an aircraft**, in one section, says that the names are the KLN 90B's and what follows from
  that (section 7).
- **Package detection** says that the detection cannot tell the two units apart.
- **Installation** says that the two packages cannot be installed together, while that is the case in the code.

A hidden comment is no text of the site and may name the other unit ("Two pins", below).

The documents of this repository (`CLAUDE.md`, the READMEs, the guides, the skills) say "KLN 89" as well.

## 3. As close to the KLN 90B manual as the unit allows

The two manuals are to read as one author's work on two units, and they are to stay that way through years of
independent updates. Every rule of this section serves that: **a difference between the two manuals exists only where
the units differ.**

### Copy, then adapt

- **A page of the KLN 89 manual starts as a copy of the KLN 90B page** on the same subject: its file, its front
  matter, its headings, its screens' field explanations. The package that writes the page makes the copy; nothing is
  copied in advance, and only what applies to the KLN 89 is copied at all.
- **The writer changes what the KLN 89's code requires and nothing else:** the controls, the page names, the text of
  the screen, the numbers, the behavior where it differs. What the KLN 89 does not have is removed, and what only the
  KLN 89 has is added in the manner of the page.
- **No improvement on the way.** A sentence that is true of the KLN 89 stays word for word, also where the writer
  would have put it better. A reworded sentence, a reordered section or a renamed heading without a reason in the
  unit is drift, and the review reports it as a finding.
- **A page with no counterpart** (a page type or a function only the KLN 89 has) is written new, by the style guide,
  with the KLN 90B page of its kind as the example.
- **One KLN 89 page may come from several KLN 90B pages**, where the KLN 89 has a function on another page than the
  KLN 90B does. The plan says which.

### The same structure

- **The same chapters in the same order** (style guide, section 17), and the page reference in the order of the
  KLN 89's own page tree.
- **The same slug for the same page, the same heading for the same section,** so that the anchors agree and a link
  differs only in its site. A page or a section only one unit has takes a name of its own. A heading that carries a
  page name (style guide, section 9) carries the KLN 89's page name, and its anchor differs with it; what follows
  the colon stays the KLN 90B's where the page shows the same thing.
- **The same screen id for the same screen** (`direct-to/ident-entry`), so that the line that shows it is the same in
  both pages.
- **The same glossary entry for the same term.** The glossary of `kln89/` takes an entry from the KLN 90B's when a
  page first needs it.

### Three kinds of difference

Every place where a KLN 89 file differs from the KLN 90B file it came from is one of these:

1. **A unit difference.** The units differ, and so do the sentences. It stays for good and needs no mark.
2. **A pin difference.** The units would agree, but one site is pinned to a kln90b commit that has a change the other
   site's pin lacks: a fix in the shared core, for example. It lasts until the other pin moves, and it is marked
   ("Two pins", below).
3. **A change for both.** A corrected error, a clearer sentence or a new rule of style that holds for both units. It
   is made in both manuals in the same commit, by the session that finds it, and the KLN 90B side is reviewed like
   any change to a published page. Where the KLN 90B side needs research of its own, the session leaves that side
   alone and reports an error in the manual (style guide, section 5).

A difference that is none of the three is drift and is removed.

A page made from parts of several KLN 90B pages, and the glossary, which takes single entries, leave the rest of
their sources behind. What a file did not take is no difference.

### The derivation record

`kln89/docs/derivation.json` lists every file of the KLN 89 site that was made from files of the KLN 90B site: the
file, its sources, and the state of each at which the two sides were last reconciled. It covers pages, the
`fields.mdx` of screens, drawings, the glossary and the annotations of the developer lists. Where a file took only
a part of a source, the entry says which part.

A script reads it (`npm run drift` in `kln89/`; the package dev-tooling builds it, and `kln89/generator/README.md`
says how it works; it stays in `kln89/` while only that site runs it):

- **It lists every pair in which either side changed since it was reconciled**, and shows the changes of each side.
- **It compares a file with its source**, so that a reader sees only what differs. The maintainer reviews an adapted
  page this way: the KLN 90B page was approved, and what is new is the difference. A page that was largely written
  anew inside the KLN 90B page's sections has little to compare and is read as a new page; the package file says
  which pages those are.
- **It records a pair as reconciled.**

**Reconciling a pair** means going through the changes of both sides since the record and deciding each one: carried
over to the other side, one of the three kinds above, or a change in a part of the source that the file did not
take. Then the pair is recorded again. A session does this

- for its own pages before it closes, with the first record of each new page;
- at its start, for the pairs its package touches;
- at every pin move of either unit ("Two pins");
- and whenever the maintainer asks for a sync of the whole manual.

A change of the KLN 90B manual does not have to reach the KLN 89 manual in the same commit. The record is what
makes that safe: a pair that was changed on one side stays on the list until someone has looked at it.

### Two pins

Each manual describes the kln90b commit its site is pinned to, and each pin moves on its own (the `update-pin`
skill). The KLN 89's branch is ahead of the released KLN 90B, and one day it may be the other way round. So the two
manuals may describe different behavior of code that both units share, for a time.

- **A pin difference is marked where the manual is ahead**, with a hidden comment at the paragraph or the field
  explanation:
  - in the KLN 89 site: `{/* ahead of the KLN 90B, issue NN: the KLN 90B manual still describes the behavior before the fix */}`
  - in the KLN 90B site: `{/* ahead of the KLN 89, issue NN: … */}`

  The mark names the kln90b issue by its number alone and never as `kln90b#NN`: that form is the bug comment's
  (style guide, section 5), which says the opposite, that the paragraph describes a bug still in the code, and a
  search for the one must not find the other. A change that has no issue is described in the mark in a few words.
  One search for `ahead of the KLN` finds every mark of both sites.
- **A writer cannot tell a pin difference from a unit difference**, because a writer reads neither commit messages
  nor issues. The writer reports each place where the KLN 89's code does something other than the copied sentence
  says, with the file and the function. The coordinator decides the kind. It is a pin difference when the change
  is in code the KLN 90B runs too (the shared core, or the same change in `vendor/kln89/kln90b`) and the KLN 90B's
  pin does not have it: `git -C vendor/kln89 log` on the file names the commit and its issue, and
  `git -C vendor/kln90b log --grep "#NN"` says whether the KLN 90B's pin has that issue's fix. The two submodules
  hold the code under different paths, so a file is not compared by its path, and a change without an issue is
  checked in the code of both.
- **A paragraph of the KLN 90B manual that carries a `kln90b#NN` comment** describes a bug. Where the KLN 89's pin
  has the fix, the KLN 89 page describes the fixed behavior and carries the mark instead of the comment.
- **When a pin moves,** the session searches the other site for the marks whose change the new pin now has (the
  log of the new pin, searched for each mark's issue; a mark without an issue is checked in the code). It has the
  paragraphs of its own site brought into line with the wording that is already there, removes the marks and
  records the pairs. The sibling paragraph is given to the writer as the text to start from. This is the one thing
  a pin move changes in the other site; it is a step of the style guide's section 19 and of the `update-pin` skill,
  for both units.
- **A pin move that puts its own site ahead** adds the mark on its own side, where the paragraph has a counterpart
  in the other manual.

### One style guide

There is one style guide and one word list. A correction of the maintainer on a KLN 89 package becomes a rule in
`style-guide.md` when it holds for both units, and it is then owed to the KLN 90B pages too: applied in the same
session where the sentences are the same (a change for both), and otherwise noted in `kln90b/docs/manual-plan.md`
under "From the KLN 89 sessions". A rule that holds only for the KLN 89 is added here.

## 4. Words and notation of the KLN 89

Section 12 of the style guide holds: official terms, checked by the reviewer against the real KLN 89 guide; a thing
that both units have keeps the name the word list gives it.

- **Text of the screen is quoted exactly as the unit shows it,** in its own spelling and case. The KLN 89 writes in
  mixed case and has its own abbreviations; no text is carried over from the KLN 90B's screen.
- **The controls** take their names from the KLN 89's front panel. The package controls writes "Controls and
  display", settles the name of every control, of the parts of the screen and of the lines of a page, and enters
  them in the table below; every later page uses exactly those. The developer section is written before it and has
  to name the controls: its package takes the names from the code, and the coordinator enters them below as
  unchecked. When the package controls confirms or changes a name, the developer pages change in the same commit.
- **Page names** are written as the unit's page tree names them (`vendor/kln89/kln89/src/pages/PageTrees.ts`), with
  the space before the number. The package site makes that tree the data of the site and has the page names link
  themselves; a page written before it, a developer page, names pages in plain text, which then links by itself.

### Word list of the KLN 89

Forms that differ from the style guide's word list or that only the KLN 89 needs. The coordinator adds to it; a
term from the code is marked "unchecked" until a review of the pilot's manual has checked it against the official
term.

| Use | Not |
| --- | --- |
| the KLN 89 (never with the B in the site's text) | the KLN 89B |
| the OBS button, the NRST button, the CRSR button; the outer knob, the inner knob (one pair, no side) | the left or right knob |
| the status column (the four lines left of the page divider; the manual's own name); the page divider | the status line, the left page |
| the annunciator bar (the bar at the bottom of the screen above the name of the page type) | the page bar |
| the mode annunciation (`Leg` or the selected course, in the third line of the status column) | the mode field |
| the page identification (the bottom line of the status column); the CRSR annunciation (`*CRSR*`) | |
| the enter prompt, the message prompt (each a sign of two cells, named in words and not quoted) | `ENT`, `MSG` as screen text |
| scratchpad message (a short message over the lower two lines of the status column) | status line message |
| cyclic field (a field that <kbd>CLR</kbd> changes, with a `>` in front) | CLR field |
| scanning window (of NAV 4) | scan field |
| the pop-up menu (of NAV 4, opened with `Menu?`); the SUA, VOR and APT selections (its entries) | the menu, the layers |
| the bottom field of the status column on NAV 4 (without a name of its own on the unit) | field 1 |
| DME arc waypoint (the waypoint of FPL 0 where the unit starts a DME arc: the fix at the beginning of the arc, or the point the unit computes, "a computed DME arc waypoint") | arc entry, start fix |
| reference waypoint (also the waypoint of the `Ref` field of NAV 2; without an entry it is the nearby VOR) | |
| the photocell | light sensor |
| the front panel | the faceplate |
| the power knob | the power/brightness knob (the brightness is automatic) |
| the pages of the power-on sequence: the Power-On page, the Self Test page, the Initialization page, the VFR-only warning page, the Database page, the Fuel on Board page | the Turn-On page, the VFR page, the Data Base page |
| airport remarks (APT 6), waypoint remark (USR 3, of a user waypoint) | |
| user waypoint (a waypoint type of its own on this unit, shown on the USR pages) | supplemental waypoint |
| software status (OTH 6) | software revision status |
| the first and the second OTH 7 page (several pages with one page name) | sub-page, screen |
| waypoint remarks (OTH 5, which lists those of airports and of user waypoints) | airport remarks (for the list of OTH 5) |
| the altitude alert annunciator (one of the remote mounted annunciators) | |
| the ALT pages; ALT 1, ALT 2 | the ALT page |
| the special use airspace alert at the first mention, then the airspace alert (SET 7 heads it `SUA ALERT`) | |
| terminal area (`TMA`), control area (`CTA`) | terminal control area |
| offset point (where the vertical path ends: the offset before or after the VNAV waypoint) | |
| the altitude to start from (the indicated altitude you enter on ALT 2 without an altitude input) | from altitude |
| the groundspeed of ALT 2 (the entry the vertical speed goes with; the present groundspeed is the GPS's) | planned groundspeed (as a name) |
| user-defined magnetic variation (the value the pilot enters on SET 2; `Auto` is the unit's own) | manual variation, entered variation (as a name) |
| the column beside the waypoints, the title of the column (of an FPL page; the manual's own names); the choices of the column | the data field, the label |
| default first character (of a waypoint identifier, SET 5) | first character (as a name) |
| the bus voltage monitor (SET 10); its voltage alert, the alert voltage, the alert delay | bus voltage alert |
| database key (SET 3) | key number |
| time interval (of the alarm on CAL 3, `in:`) | period |
| `Headwind`, `Tailwind` of CAL 7 and OTH 11: a headwind or tailwind, the groundspeed less the true airspeed | headwind component |

## 5. Bugs

Section 5 of the style guide holds, with these changes:

- **Every suspected bug in the KLN 89's code is presented to the maintainer** (maintainer, 2026-12-18): a writer or
  a reviewer reports it to the coordinator, and the coordinator shows the maintainer the title, what is wrong and
  the reproduction, as for the KLN 90B.
- **It is filed at https://github.com/falcon71/kln90b/issues with the labels `bug` and `KLN 89`**, once the
  maintainer approves. A bug in code that both units run gets the label `KLN 90B` as well, when the coordinator has
  found it in `vendor/kln89/kln90b` too. The issue names the unit in its text and never mentions this manual.
- **The submodule's own rule is not ours.** `vendor/kln89/kln89/CLAUDE.md` says at the pin that a KLN 89 bug gets no
  issue while the unit's roadmap is open. That is a rule for sessions in the kln90b repository. Sessions here cannot
  write that roadmap, so their bugs go to the issues (maintainer, 2026-12-18).
- **Before a bug is presented, it is checked at the newest commit of the branch,** because the pin may be behind:
  `git -C vendor/kln89 fetch origin` changes no file of this repository, and `git -C vendor/kln89 show
  origin/kln89:<path>` shows the code. A bug that is fixed there is not filed. The page describes the pin, and its
  paragraph gets the bug comment with the issue of the fix (`kln90b#NN`), or `kln90b@<commit>` where the fix has no
  issue, so that the next pin move finds the paragraph.
- **The search for duplicates** covers open and closed issues of both labels.
- The hidden comment keeps its form, `kln90b#NN`, in the KLN 89 site too.
- An error in the KLN 89 manual goes to this repository's issues with the `bug` label and "KLN 89" in its title.

## 6. What the KLN 89 manual covers

Sections 2, 3 and 17 of the style guide hold. What follows from the state of the unit:

- **The unit is not released.** Its site stays unlinked and `noindex` until the maintainer says otherwise
  (`CLAUDE.md`), and its home page says that the documentation is a work in progress. No page of the KLN 90B site
  links to it. The Installation page and the download buttons are written when there is a release to install.
- **One version.** The KLN 89 exists for Microsoft Flight Simulator 2024 only; nothing is said about another
  simulator.
- **No failures.** The KLN 89 has no simulated failures yet, so the manual has no page "Simulated failures" and no
  chapter for failure pages, and no sentence about failures is carried over (style guide, section 3: a feature the
  simulation lacks is not mentioned). When the unit gets them, the pages are derived then.
- **No warm-up.** The screen stays dark for a few seconds after the power-on, but it does not warm up: its display is of
  another technology than the KLN 90B's CRT, which needs the warm-up (maintainer, 2026-12-29). The style guide's examples of
  the warm-up (sections 8, 11 and 17) hold for the KLN 90B alone; a KLN 89 page says that the screen is dark and gives no
  reason.
- **What exists only in the simulation** carries the Simulator only box, as in the KLN 90B manual: keyboard mode,
  the unit's page of fictitious settings, the route from the EFB.
- **What depends on the installation** carries the Availability box: what the unit is approved for, a fuel computer,
  an air data computer, an altitude input, altitude alerting. No key is named outside the developer section.
- **The screens** use the same navigation data extract as the KLN 90B's (`shared/navdata`), and the same places
  where a screen is the counterpart of a KLN 90B screen.
- **The tutorial flights fly the KLN 90B's two routes** (maintainer, 2026-12-18; style guide, section 17), so that
  the narrative, the charts and the altitudes are the same and only the steps and the screens differ.
  **A feature that only the KLN 89 has is taught where the flight gives a use for it** (maintainer, 2026-12-29: the arrow of the
  nearest special use airspaces and the airspaces on NAV 4, at the airspace alert for the Seattle Class B). The plan of a tutorial
  goes through the features the KLN 90B lacks and says for each where the flight can use it, or that it cannot.
- **Known limitations follows the KLN 90B's rules** (maintainer, 2026-12-18; style guide, section 10): what the
  simulation does not do that a pilot might expect, one short entry each, in pilot terms. What the unit has not
  built is listed there and mentioned nowhere else.

## 7. The developer section of the KLN 89

`developer-style-guide.md` holds. The section is the first part of the site that is written, because an aircraft
developer is integrating the unit now (maintainer, 2026-12-18).

- **It documents the unit as it is at the pin, borrowed names included** (maintainer, 2026-12-18). The KLN 89 still
  answers to names of the KLN 90B (events, variables, paths of its package), and the pages give those names, because
  they are what works. When the unit gets names of its own, a pin move brings them into the documentation; the
  plan holds a package for that, which also writes the page on bundling the unit with an aircraft.
- **Section 1 of the developer guide is out of date on one point:** it says that every name differs between the
  units and that a page never mentions the other unit. For the KLN 89 section:
  - A borrowed name is given as the name it is. The page that tells the developer how to add the unit says once that
    the names are the KLN 90B's and what follows from that for an aircraft; no other page explains it. Package
    detection states the one consequence that is its own (section 2).
  - **The page "Differences from the KLN 90B" is the one page that names the other unit throughout** (maintainer,
    2026-12-18). Everywhere else the rule of section 2 holds.
- **Differences from the KLN 90B.** For the developer who has integrated the KLN 90B and wants only what changes:
  what the aircraft must do differently, which keys, events and variables one unit has and the other lacks, and
  which behave differently. It is the last page of the section. It follows section 4 of the developer guide: the
  lists of names that only one unit has are computed from the generated lists of the two sites, never typed, and
  each row links the page that has the detail. It compares with the KLN 90B as that unit's site documents it, so a
  pin move of either unit can change it, and it is looked at after each. A page of its kind, "Differences from the
  KLN 89", is added to the KLN 90B site at some point after version 1.0 of the KLN 89 has been released
  (maintainer, 2026-12-18); until then the KLN 90B site links nothing of the KLN 89.
  - **It compares like with like** (maintainer, 2026-12-26). A row starts from the signal that both units have and use first
    and then names what only one has in addition: both drive the needle with `GPS WP CROSS TRK`, and the KLN 90B's digital LVar comes on top.
  - **An output the KLN 89 lacks is explained by the interface it lacks,** in a clause, not only reported as "not written" (maintainer,
    2026-12-26): it has no ARINC 429 output, and so no roll steering and no ARINC 429 data for an EFIS.
- **One unit in an aircraft.** The KLN 89 is in development and no aircraft supports it yet. Both units are supported together once the
  KLN 89 has names of its own (kln90b issue 595; maintainer, 2026-12-26). Until then no page advises an aircraft that is to take either
  unit: how to tell them apart, which bindings to keep for the other, how to read both by one set of names.
- **The interface may change until the first release.** The overview of the section says so in one caution box,
  because an integration then breaks without an error. No other page repeats it.
- **A key that nothing reads yet says what it is for.** The `Output.ExternalAnnunciators` keys will be used for the failure
  simulation in the future, and their sections say so instead of "has no effect" (maintainer, 2027-01-01). This is the
  one exception to "No promises" of the developer guide, section 5.
- **Sources.** The code in `vendor/kln89/kln89` and `vendor/kln89/klncore`, as section 3 of the developer guide
  orders them, and the KLN 90B's developer pages for the form. The submodule describes the interface in
  `kln89/docs/aircraft-interface.md` and `kln89/docs/borrowed-identity.md`; these cite pages of the real manuals,
  connector pins and facts of the real unit, so **a writer or a researcher does not open them**. The coordinator
  reads them and gives the writer the files and functions to look at, never a statement of theirs. Where one of
  them says something the code does not bear out, the coordinator presents it to the maintainer with the bugs,
  because the kln90b project keeps these documents true to the code; this differs on purpose from the wiki's pages
  of the KLN 90B, where such a statement is left out and never filed.
- **Snippets** come from the KLN 90B's developer pages, where the maintainer has tried them, with every name checked
  against the KLN 89's code, and from the KLN 89's `cfg/panel.xml`, shown as committed.
- **Version history.** It starts once version 1.0 of the KLN 89 has been released (maintainer, 2026-12-18): 1.0 is
  the baseline, as 2.0.0 is the KLN 90B's, and the first entry of a page is the release after it that changed its
  topic. Until then no page has a version history, and a change between two pins is recorded nowhere on the site.
- **No role reads a real manual** for this section, as for the KLN 90B's.

## 8. How a KLN 89 package is worked

`coordinator-prompt.md` holds, and its section "The KLN 89 manual" says step by step what differs: the research is
a comparison of the KLN 90B pages with the KLN 89's code, the writer copies and adapts, and the review asks two
questions more than the KLN 90B's. Is every sentence that was carried over unchanged true of the KLN 89? Does every
changed sentence have a reason in the unit? The first guards the facts, the second the closeness of the two manuals.

An agent of a KLN 89 session changes a file of the KLN 90B site only for a change for both that the coordinator
assigned to it.

## 9. Checklist

In addition to the checklists of the two guides, before a writer hands in a page of the KLN 89 site:

- [ ] The page started as a copy of the KLN 90B page the plan names; every sentence that differs has its reason in
      the KLN 89's code.
- [ ] Every sentence that was carried over was found true in the KLN 89's code or on a generated screen.
- [ ] "KLN 89" without the B; the other unit not named.
- [ ] Screen text quoted as the KLN 89 shows it; no control, page name or screen text of the KLN 90B left behind.
- [ ] Slugs, headings and screen ids the same as the KLN 90B's where the page, the section or the screen is the
      same.
- [ ] The list of changed, added and removed sentences returned to the coordinator, and every place where the
      KLN 89's code does something other than the copied sentence says, with file and function.
- [ ] `npm run build` in `kln89/` passes.
