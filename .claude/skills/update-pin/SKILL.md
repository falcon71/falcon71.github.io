---
name: update-pin
description: Use when the maintainer asks to update, move or bump a pin of this repository, the kln90b pin (vendor/kln90b, the KLN 90B manual), the kln89 pin (vendor/kln89, the KLN 89 manual), or "the pin" without naming a unit; to follow a new kln90b release or a new commit of kln90b's main or kln89 branch; to regenerate the screens after kln90b changed; or when `npm run screens` refuses because kln90b/screens/kln90b-commit.txt or kln89/screens/kln89-commit.txt names another commit than its submodule.
---

# Updating a pin

## Which pin

This repository holds a manual per unit, each pinned to a commit of the kln90b repository through its own submodule. The
argument of this skill is the unit whose pin moves: `kln90b` or `kln89`. If the maintainer did not say which (an
"update the pin", a bare `/update-pin`), ask which one and do nothing before the answer: no branch, no fetch, no
checkout. If you came here because `npm run screens` refused, tell the maintainer which manifest the refusal named
(the manifest belongs to one site, see the table) and ask whether to move that pin.

A pin move touches one site only: the submodule, the site folder and the files of that unit in the table. The other
site and its submodule stay as they are, with two exceptions. The hidden marks `ahead of the KLN …` that the other
site's manual carries for changes the new pin now has are removed there, once this site's paragraphs are in line
(section 3, "The other manual"). And after a move of the KLN 90B's pin, the KLN 89's page "Differences from the KLN 90B"
is looked at, because it compares with the KLN 90B's generated lists. Code in `shared/` changes only when a shared test
fails after the move (section 2).

Everything below that differs between the units reads from this table: `<submodule>` and `<site>` are the first two
rows, and a step that names one unit is that unit's alone.

| | KLN 90B (`kln90b`) | KLN 89 (`kln89`) |
| --- | --- | --- |
| `<submodule>` | `vendor/kln90b` | `vendor/kln89` |
| `<site>` | `kln90b/` | `kln89/` |
| Target | newest commit of `origin/main` | newest commit of `origin/kln89` |
| Tags | `kln90b_v2.3.0` for 2024 (older ones `v2.2.0`) | none yet |
| Branch here | `update-kln90b-<tag or short sha>` | `update-kln89-<short sha>` |
| Install | `npm ci --prefix vendor/kln90b` | `npm ci --prefix vendor/kln89` (the workspace root, not `vendor/kln89/kln89`) |
| Builders to compare, inside the submodule | `test/harness/navdata/builders.ts` | `klncore/testing/navdata/builders.ts` |
| Manifest | `kln90b/screens/kln90b-commit.txt` | `kln89/screens/kln89-commit.txt` |
| Type check, in `<site>` | `node ../vendor/kln90b/node_modules/typescript/bin/tsc -p generator --noEmit` | `node ../vendor/kln89/node_modules/typescript/bin/tsc -p generator --noEmit` |
| Harness | `vendor/kln90b/test/harness/` | `vendor/kln89/kln89/test/harness/`, over `vendor/kln89/klncore/testing/` |
| Own steps | hardware files, STA 3, developer lists, the footer's version | `npm run fonts`, developer lists |
| Text work | section 3, with writers and reviewers | section 3, for the pages that are written; a field whose explanations are Lorem Ipsum gets placeholder text |
| Rules | `docs/style-guide.md`, `docs/developer-style-guide.md` | the same, with `docs/kln89-house-rules.md` |

## Overview

The manual describes the kln90b commit it is pinned to. Moving the pin is three jobs in one branch: move the
submodule, make every screen generate again, and check the manual's text against what changed between the old
and the new pin. The mechanics are in `<site>/generator/README.md` ("Moving the pin") and, for the KLN 90B, the
procedure in `docs/style-guide.md`, section 19; this skill adds what those leave out.

**The manual's depth does not follow the size of the diff.** The style guide sets the depth (sections 2 and 8), and
a pin move does not change it. Much of kln90b's work is on details and edge cases that the manual never described
and should not start to describe. A pin move that changes no sentence of the manual is a valid result.

**You are the coordinator for this work** (`docs/coordinator-prompt.md`). You move the pin, fix the generator and the
screen descriptions, and commit. You write no manual text: writers and reviewers do, as subagents. The Lorem Ipsum of
a KLN 89 screen that no page describes yet is no manual text; you write it yourself.

## 1. Move the pin

1. If an earlier update of either pin is on a branch that is not merged into main yet, ask the maintainer what to
   do with it before you start. Otherwise create a branch from main before the first edit, named as the table says:
   `git switch -c update-kln90b-<tag or short sha>` or `git switch -c update-kln89-<short sha>`. The name needs the
   target, so run the fetch of step 3 first and read the target from it; a fetch inside the submodule changes no file
   of this repository.
2. Note where you start: `BASE`, the commit of this repository before the pin moves (`git rev-parse HEAD`), and
   `OLD`, the old pin (`git -C <submodule> rev-parse HEAD`). Shell variables do not survive between commands; once
   the pin commit exists, `BASE` is its parent and `OLD` is `git rev-parse <BASE>:<submodule>`.
3. `git -C <submodule> fetch origin --tags`. **The target is the newest commit of the table's branch**
   (`origin/main` for the KLN 90B, `origin/kln89` for the KLN 89), even when it is ahead of the newest tag: the
   maintainer wants the manual to follow kln90b's development, not only its releases.
4. `git -C <submodule> checkout <new>`, then `git add <submodule>` and commit:
   - KLN 90B: "Move the kln90b pin to <tag> (<short sha>)" when a tag points at it
     (`git -C vendor/kln90b describe --tags origin/main` prints the bare tag), "Move the kln90b pin to <short sha>"
     otherwise. Releases of the KLN 90B for 2024 are tagged `kln90b_v2.3.0` (older ones `v2.2.0`); the repository
     holds the KLN 89 too, and a tag of the KLN 89 is no tag of this pin.
   - KLN 89: "Move the kln89 pin to <short sha>". The KLN 89 has no tags of its own yet, and a tag of the KLN 90B
     that `describe` may find on the `kln89` branch is no tag of this pin.
5. The table's install command (the dependencies change between pins).
6. `git -C <submodule> diff <OLD> <new> -- <builders to compare>`, with the table's path. If it is not empty, follow
   `<site>/generator/harness-lgpl/README.md` ("Moving the pin").
7. KLN 89 only: run `npm run fonts` in `kln89/`. It writes the display's fonts to `kln89/src/assets/fonts/` from the
   new pin. A changed file means the unit's glyphs changed: every screen then looks different on the site even where
   `screen.txt` stays the same. Commit the fonts with the screens and tell the maintainer in the report.

Never edit anything in `vendor/kln90b` or `vendor/kln89`, never push.

## 2. Regenerate the screens

Run `npm run screens` in `<site>` **without filters, every time**. A full run takes seconds. A filtered run refuses
until a full run has passed and written the new commit to the site's manifest. Do not get around that by starting
Vitest yourself or by editing the manifest: a manifest that names the new commit over screens of the old one is a lie
the build cannot catch.

A screen that fails at a step or a field usually means the unit behaves differently. One that fails to compile or
import means the harness changed (a helper moved or changed its signature): fix the import or the call in this
repository, never in the submodule. For a behavior change, find it in the code
(`git -C <submodule> log -p <OLD>..<new> -- <file>`), then fix the description to stage what a pilot would now do.
The errors of each generator are described in `<site>/generator/README.md`, "Describing a screen".

| Failure | Usual cause | Fix |
| --- | --- | --- |
| KLN 90B: `cursorTo: no field "..."` | The unit skips or changed a step (a list it no longer shows) | Change the shared steps in `<site>/screens/shared/`; remove the screens of the vanished step (below) |
| KLN 90B: `a message is pending`; KLN 89: `a message is unread` | A message now comes at another time, often later than the step that answered it | Wait for it before answering (`wait(...)` with the constant exported by the unit's code in `<submodule>`, not a literal); the answering helper (`adjustCourseIndicator` on the KLN 90B, `answerMessages` on the KLN 89) does nothing without the message |
| `... matches no element of map X` (KLN 90B), `... of the map` (KLN 89) | The element is drawn but lights no pixel of its own (another element covers it), or its point is named differently | Drop the locator for a moment: the error `... belongs to no field` lists every element; compare with `git show <BASE>:kln90b/screens/<id>/map-X.svg` or `git show <BASE>:kln89/screens/<id>/map.svg` |
| `matches ... more than once` / regex finds nothing | Layout or text of the page changed | Rewrite the regex to the new text; the field explanation then needs a writer, or keeps its placeholder where it is still Lorem Ipsum (KLN 89) |
| `fields.mdx and the screen description disagree` | A field was added to or removed from the description | Give a new field a `<Field>` in the screen's `fields.mdx`, its text by a writer, or Lorem Ipsum where the screen's other explanations still are (KLN 89); remove the entry of a field that vanished |

While debugging, too, every run is a full `npm run screens`; the failures you are not looking at only add lines to the
output. To see what the unit does inside the steps: `KLN_TEST_LOG=1 npm run screens` shows `console.log` (it is
swallowed otherwise; in PowerShell `$env:KLN_TEST_LOG='1'; npm run screens`), or throw an `Error` with what you want
to see. On the KLN 90B that is `await u.panel.readMessages()`, or `Screen.read().dump()` with `Screen` from
`vendor/kln90b/test/harness/render/screen`; on the KLN 89 a failing field already prints the captured screen, and
`Screen` of `vendor/kln89/kln89/test/harness/render/screen` reads the display. Remove all of it before committing.

**Removing a screen whose state no longer exists:** `git rm -r <site>/screens/<id>`, then remove every
`<KlnScreen screen="<id>" />` and every mention that `grep -rn "<id>"` finds:
- KLN 90B: `grep -rn "<id>" kln90b/src kln90b/screens kln90b/docs/manual-plan.md`; dated plans and specs under
  `kln90b/docs/superpowers/` stay as they are. If the page still has that variant in another situation (the runway
  list of a procedure whose runways differ), the page reference needs a screen of it staged elsewhere (style guide,
  section 13): a new screen, with a writer for its `fields.mdx`.
- KLN 89: `grep -rn "<id>" kln89/src kln89/screens kln89/docs/manual-plan.md`, and its entry in
  `kln89/docs/derivation.json`. A written page that still has the variant in another situation needs a new screen, as
  above; a hello screen (Lorem Ipsum) just goes. Tell the maintainer in the report.

Then, in `<site>`: `npm run screens:test` and the table's type check. A generator test that staged the old
behavior is changed to stage the new one, never loosened. A test that still passes after the pin moved may pass for
the wrong reason (a message that no longer exists is trivially "answered"). For every test you changed, verify by
mutation (the maintainer's CLAUDE.md): break the subject, see it fail, restore, `git diff` clean. The subject of a
generator test is the generator (`<site>/generator/`, a helper such as `adjustCourseIndicator` or `answerMessages`),
so that is where the mutation goes; the submodule is never mutated.

**A test of `shared/` that fails** (they run as the project `shared` under `npm run screens:test`) is fixed in
`shared/`, never with a copy in the site. Then run `npm run screens:test` in both `kln90b/` and `kln89/`, and
`npm run screens` in the other site, which must leave `git status` clean. If it does not, the fix changed the other
site: ask the maintainer before you go on.

### KLN 90B only: hardware files, STA 3

Run `npm run hardware-files` in `kln90b/`: it rewrites the SPAD.neXt and FSUIPC files that External hardware
offers for download (`kln90b/public/downloads/`) from the new `HEvents.ts`. A changed file means the H events
changed; External hardware is then part of the text work below.

**The STA 3 page always shows the version of the KLN 90B the manual is written against**, the `version` of
`vendor/kln90b/package.json` at the new pin. The screen `pages/sta/sta-3` reads it from there through a mock in its
`screen.ts`, because the source tree holds only a template that kln90b's build fills in. After the full run, compare
the second row of `kln90b/screens/pages/sta/sta-3/screen.txt` with that `version`. If they differ (the mock no longer
takes hold, the template or `Version.ts` moved), fix the mock in `screen.ts`; never write the version into the screen
or the screen description by hand.

### Both units: developer lists

Run `npm run developer-lists` in `<site>`: it rereads the H events, LVars, SimVars, K events and panel.xml keys of
the aircraft developer section and checks `src/data/developers/annotations.json` against them both ways
(`<site>/generator/README.md`, "Developer lists").

- **It stops with "no entry for the generated name"**: kln90b added or renamed a name. Run
  `npm run developer-lists -- --add-annotations`, then have the new entry annotated from the code (an annotator, not a
  writer of the pilot's manual). For the KLN 89 it starts as the KLN 90B's entry of the same name, if there is one. A rename also leaves an entry that "names nothing generated"; move its text to the new entry
  and remove the old one.
- **It stops with "names nothing generated"**: a name was removed or renamed. Remove or rename the entry.
- **It stops in the extraction** (a declaration or call in a form it does not know, an LVar it cannot place): the code has a
  new form. Extend the extraction in `<site>/generator/lib/` and its test; do not weaken the check. The next pin of the KLN 90B
  brings the forms that the KLN 89's extraction already reads: take that extraction over into `shared/`
  (`kln90b/docs/manual-plan.md`, "From the KLN 89 sessions") instead of writing it a second time. Ask the maintainer when
  the new form looks unintended.
- **A generated file under `src/data/developers/generated/` changed**: that is the signal for the text work. Every page of the
  section that shows or names the changed list, and its version history, needs a look; the name check of `npm run build`
  fails on a name a page still uses that the code no longer has. The KLN 89 has no version history before its version 1.0.
- **"Differences from the KLN 90B"** (`kln89/src/content/docs/developers/differences.mdx`, once it exists) is looked at after every
  pin move of either unit. Its lists of names are computed from the generated lists of both sites and change by
  themselves; the rows written by hand do not. After a move of the KLN 90B's pin, build `kln89/` too: a list that has
  become empty stops its build, and the page then loses that heading.

### Commit

Commit the screens, the generator changes and the unit's own files (the developer lists; KLN 90B: the download files;
KLN 89: the fonts and the placeholder `fields.mdx` entries) before the text work starts, so that writers see the
committed screens.

## 3. Update the manual

### What of the KLN 89 has text

The KLN 89's manual is being written (`kln89/docs/manual-plan.md` says which pages exist). The text work below applies to
every page that exists, the developer section included, with the KLN 89's paths: `kln89/` for the site,
`vendor/kln89/kln89/src/` for the unit's code and `vendor/kln89/klncore/src/` for the shared core, `kln89/docs/plan/` for the
package files. A KLN 89 writer works under the house rules: its sources are named in
`docs/kln89-house-rules.md`, section 1, and a sentence shared with the KLN 90B's page changes only for a reason in the
unit (section 3). Screens that no page describes yet keep Lorem Ipsum: a new field gets a `<Field>` with it, a vanished
field loses its entry (section 2). A move that touches no written page has no text work: no writers, no reviewers.

### The text work

Collect the changes, as coordinator. You may read the commit messages and the issues to find what changed; only the
writers may not.

- `git -C <submodule> log --oneline <OLD>..<new>`; every `fixes #NN` names a kln90b issue to read.
- `grep -rn "kln90b#NN" <site>/src <site>/screens` for every fixed issue: those paragraphs, field explanations and
  comments in screen descriptions describe the old behavior.
- KLN 89: `grep -rnE "kln90b@[0-9a-f]+" kln89/src kln89/screens` finds the bugs whose fix has no issue; the comment names the
  commit of the fix. `git -C vendor/kln89 merge-base --is-ancestor <commit> <new>` says whether the new pin has it.
- `git diff --stat <BASE> HEAD -- <site>/screens` (after the screens commit): every changed, added or removed
  `screen.txt` or map SVG, and every page that shows it (`grep -rln 'screen="<id>"' <site>/src`).
- `git diff <BASE> HEAD -- <site>/src/data/developers/generated`: every changed list, and the developer pages that show or
  name it (section 2, "Both units: developer lists").
- KLN 90B: `git -C vendor/kln90b diff --stat <OLD> <new> -- <path>` over what a pilot sees, paths inside the submodule:
  `kln90b/pages`, `kln90b/controls`, `kln90b/data/PersistentMessages.ts` (messages),
  `kln90b/settings/KLN90BPlaneSettings.ts` (installation options, told in pilot terms), `kln90b/HEvents.ts` (External
  hardware), `kln90b/data/navdata` and `kln90b/services` (procedures, EFB).
- KLN 89: the same over `kln89/src` and `klncore/src`: the pages, the controls, the messages, the settings
  (`kln89/src/settings/KLN89BPlaneSettings.ts`), the H events (`kln89/src/HEvents.ts`), the navigation data and the services.
- KLN 90B: the major version for the footer (`kln90b/src/components/Footer.astro`).

#### Decide what reaches the manual

Before any writer starts, sort every change you collected. This is your decision as coordinator, not the writer's: a
writer who is pointed at changed code takes the pointer as an order to write about it. A change gets a writer only if
one of these holds:

- **The manual now says something wrong.** Read the paragraphs and field explanations that cover the changed
  behavior, at the depth they have today. A sentence that no longer matches the unit is rewritten. A `kln90b#NN`
  comment always counts: its paragraph describes the old behavior.
- **A pilot in normal use now sees or does something different**: a new or removed page, field, message or
  installation option, a step that is new or gone, a changed screen. Every changed, added or removed screen gets a
  look at its field explanations and at the text of the pages that show it, even if the look ends without an edit.

Every other change gets no writer, whatever its size in the diff: a corrected edge case that the manual never
mentioned, a state only a failure brings, a case a pilot hardly ever meets, the order or timing of internal steps
(style guide, section 8: "Only details that change what the pilot does or expects", "No section and no screen for a
case a pilot hardly ever meets"). The text that covers the feature was right before and is right now. If you are
not sure whether a change passes, it does not; list it for the maintainer (section 4) instead of starting a writer.

Keep the changes you left out in your scratchpad, each with a line on why. If nothing passes, no writer starts, and
the text work is done.

#### Writers and reviewers

Record in the coordinator's plan (`<site>/docs/manual-plan.md` and the package files in `<site>/docs/plan/`) only what it holds
anyway: the status of each page to rewrite, and in the package's file the screens added or removed. The list of what changed stays in your scratchpad, because writers read
the plan. Then start one writer per page group that has a change which passed, and a
reviewer for each draft, with the prompts of `docs/coordinator-prompt.md` ("Starting agents"; `model` always set,
never a fork). Tell a writer **where** to look (the page, the screen ids, the files and functions that changed, the
`kln90b#NN` and `kln90b@` comments to resolve), never **what** changed: commit messages, issues and kln90b's `docs/` paraphrase
the real manual and are not a writer's source. Point only at the code of the changes that passed. Remove each
`kln90b#NN` comment once its paragraph describes the fixed behavior. New bugs go through style guide section 5.

Every writer's prompt for a pin move also says:

- The task is to check that the page is still true of the unit and to correct what is not. The page's level of
  detail is right as it is and stays.
- "Nothing to change" is a valid result, and so is a paragraph that gets shorter. Return it with the reason.
- A fact the page did not carry before is added only if it changes what a pilot does or expects in normal use
  (style guide, section 8). That the code handles a case is no reason to describe it.
- Return, next to the usual list, every sentence added and every sentence removed.

Every reviewer's prompt also says: go through the sentences the draft adds, one by one, and report each that a
pilot in normal use would not miss, even when it is true. A correct sentence that deepens the page beyond its
neighbors is a finding. A draft that grew much more than the screens changed is suspect as a whole.

Once the commits have been worked in, check every comment that still cites an issue:
`grep -rn "kln90b#[0-9]" <site>/src <site>/screens`, plus any that cite this repository's issues. Read each cited
issue (`issue_read` of the github MCP server). If it was closed as not planned (`state_reason` `not_planned`), the
behavior the paragraph describes stays, so remove the comment and leave the paragraph as it is. Comments on open
issues stay.

#### The other manual

Both manuals may describe the same code of the shared core at different commits (`docs/kln89-house-rules.md`, section 3,
"Two pins"; `docs/style-guide.md`, section 19, step 8). At a pin move of either unit:

- **The marks of the other site.** `grep -rn "ahead of the KLN" kln90b/src kln90b/screens kln89/src kln89/screens` lists every
  mark. For each mark in the other site, look whether the new pin has its change: `git -C <submodule> log --grep "#NN" <new>`
  for the issue it names, the code itself for a mark without one. If it has, this site's paragraph is brought into line with
  the wording that is already there (the writer gets the sibling paragraph as the text to start from), and the mark goes.
- **The marks of this site.** Where a paragraph now describes a change of the shared core that the other pin lacks, and
  it has a counterpart in the other manual, it gets the mark, in the form of the house rules. The mark names the issue by its
  number alone, never as `kln90b#NN`.
- **The drift check.** `npm run drift` in `kln89/` lists every pair of files of the two manuals that changed on either side
  since it was reconciled (`kln89/generator/README.md`, "The drift check"). Go through the pairs this move touched, decide each
  change (house rules, section 3, "The derivation record"), and record them again. A pair that was on the list before the move
  is not this session's; name it in the report.

## 4. Finish

`npm run build` in `<site>` passes without new `[page links]` warnings, and after a move of the KLN 90B's pin the build of
`kln89/` passes too. Run `npm run screens` in `<site>` once more on
the committed tree: it must leave `git status` clean. Report to the maintainer what moved, which screens changed or
went, which pages were rewritten (or that none was), what changed in kln90b and was left out of the manual with the
reason for each, so that the maintainer can overrule it, and what could not be checked (the tutorial flights are flown
by the maintainer only). Name the marks removed and set, and the pairs the drift check still lists. For the KLN 89, report the changed
screens and fonts and the placeholder fields added or removed as well.
Merge into main only after the maintainer approves, then delete the branch with `git branch -d`.

## Common mistakes

- Starting before the maintainer said which pin moves, or guessing it from the branch you are on.
- Running a command of one unit against the other: a KLN 90B path, install or type check in a KLN 89 move, or the
  reverse. Every path that differs is in the table.
- Installing the KLN 89 in `vendor/kln89/kln89` instead of the workspace root `vendor/kln89`.
- Taking the newest tag when the newest commit is ahead of it, or a KLN 90B tag as the KLN 89's.
- Running one screen through Vitest directly, or editing the manifest, to skip the full run.
- Deleting a screen folder but leaving its `<KlnScreen>` on a page (the build fails) or in the plan file.
- Answering a message before the unit has posted it: the screen passes only because it is captured before the
  message comes, and a screen with a few more steps on the same shared state flashes the message prompt.
- Fixing a failing shared test in one site instead of in `shared/`, or not running the other site's tests after it.
- Passing a writer the content of a commit message or an issue instead of the code to read.
- Starting a writer for every file that changed. A large diff in edge-case handling is no reason for new text; the
  manual gets deeper with every pin move until it reads like the code.
- Starting writers for a KLN 89 page that is not written yet, or for a screen that still has Lorem Ipsum.
- Moving the KLN 90B's pin without building `kln89/`, whose comparison lists read the KLN 90B's generated files.
