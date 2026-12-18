---
name: update-pin
description: Use when the maintainer asks to update, move or bump the kln90b pin or the vendor/kln90b submodule, to follow a new kln90b release or commit, or to regenerate the screens after kln90b changed; also when `npm run screens` refuses because screens/kln90b-commit.txt names another commit than the submodule.
---

# Updating the kln90b pin

## Overview

The manual describes the kln90b commit it is pinned to. Moving the pin is three jobs in one branch: move the
submodule, make every screen generate again, and check the manual's text against what changed between the old
and the new pin. The mechanics are in `kln90b/generator/README.md` ("Moving the pin") and the procedure in
`docs/style-guide.md`, section 19; this skill adds what those leave out.

**The manual's depth does not follow the size of the diff.** The style guide sets the depth (sections 2 and 8), and
a pin move does not change it. Much of kln90b's work is on details and edge cases that the manual never described
and should not start to describe. A pin move that changes no sentence of the manual is a valid result.

**You are the coordinator for this work** (`docs/coordinator-prompt.md`). You move the pin, fix the generator and the
screen descriptions, and commit. You write no manual text: writers and reviewers do, as subagents.

## 1. Move the pin

1. If an earlier pin update is on a branch that is not merged into main yet, ask the maintainer what to do with it
   before you start. Otherwise create a branch from main before the first edit:
   `git switch -c update-kln90b-<tag or short sha>`.
2. Note where you start: `BASE`, the commit of this repository before the pin moves (`git rev-parse HEAD`), and
   `OLD`, the old pin (`git -C vendor/kln90b rev-parse HEAD`). Shell variables do not survive between commands; once
   the pin commit exists, `BASE` is its parent and `OLD` is `git rev-parse <BASE>:vendor/kln90b`.
3. `git -C vendor/kln90b fetch origin --tags`. **The target is the newest commit, `origin/main`**, even when it is
   ahead of the newest tag: the maintainer wants the manual to follow kln90b's main, not only its releases.
4. `git -C vendor/kln90b checkout <new>`, then `git add vendor/kln90b` and commit "Move the kln90b pin to <tag>
   (<short sha>)" when a tag points at it (`git -C vendor/kln90b describe --tags origin/main` prints the bare tag),
   "Move the kln90b pin to <short sha>" otherwise. Releases of the KLN 90B for 2024 are tagged `kln90b_v2.3.0`
   (older ones `v2.2.0`); the repository is going to hold the KLN 89 too, and a tag of the KLN 89 is no tag of this
   pin.
5. `npm ci --prefix vendor/kln90b` (the dependencies change between pins).
6. `git -C vendor/kln90b diff <OLD> <new> -- test/harness/navdata/builders.ts`. If it is not empty, follow
   `kln90b/generator/harness-lgpl/README.md` ("Moving the pin").

Never edit anything in `vendor/kln90b`, never push.

## 2. Regenerate the screens

Run `npm run screens` in `kln90b/` **without filters, every time**. A full run takes seconds. A filtered run refuses
until a full run has passed and written the new commit to `screens/kln90b-commit.txt`. Do not get around that by
starting Vitest yourself or by editing the manifest: a manifest that names the new commit over screens of the old one
is a lie the build cannot catch.

A screen that fails at a step or a field usually means the unit behaves differently. One that fails to compile or
import means the harness changed (a helper moved or changed its signature): fix the import or the call in this
repository, never in the submodule. For a behavior change, find it in the code
(`git -C vendor/kln90b log -p <OLD>..<new> -- <file>`), then fix the description to stage what a pilot would now do.

| Failure | Usual cause | Fix |
| --- | --- | --- |
| `cursorTo: no field "..."` | The unit skips or changed a step (a list it no longer shows) | Change the shared steps in `screens/shared/`; remove the screens of the vanished step (below) |
| `a message is pending` | A message now comes at another time, often later than the step that answered it | Wait for it before answering (`wait(...)` with the constant exported by kln90b, not a literal); `adjustCourseIndicator` does nothing without the message |
| `... matches no element of map X` | The element is drawn but lights no pixel of its own (another element covers it), or its point is named differently | Drop the locator for a moment: the error `... belongs to no field` lists every element; compare with `git show <BASE>:kln90b/screens/<id>/map-X.svg` |
| `matches ... more than once` / regex finds nothing | Layout or text of the page changed | Rewrite the regex to the new text; the field explanation then needs a writer |

While debugging, too, every run is a full `npm run screens`; the failures you are not looking at only add lines to the
output. To see what the unit does inside the steps: `KLN_TEST_LOG=1 npm run screens` shows `console.log` (it is
swallowed otherwise; in PowerShell `$env:KLN_TEST_LOG='1'; npm run screens`), or throw an `Error` with what you want
to see (`await u.panel.readMessages()`, or `Screen.read().dump()`
with `Screen` from `vendor/kln90b/test/harness/render/screen`). Remove all of it before committing.

**Removing a screen whose state no longer exists:** `git rm -r screens/<id>`, then
`grep -rn "<id>" kln90b/src kln90b/screens kln90b/docs/manual-plan.md` and remove every `<KlnScreen screen="<id>" />` and
every mention; dated plans and specs under `kln90b/docs/superpowers/` stay as they are. If the page still has that variant
in another situation (the runway list of a procedure whose runways differ), the page reference needs a screen of it
staged elsewhere (style guide, section 13): a new screen, with a writer for its `fields.mdx`.

Then, in `kln90b/`: `npm run screens:test` and
`node ../vendor/kln90b/node_modules/typescript/bin/tsc -p generator --noEmit`. A generator test that staged the old
behavior is changed to stage the new one, never loosened. A test that still passes after the pin moved may pass for
the wrong reason (a message that no longer exists is trivially "answered"). For every test you changed, verify by
mutation (the maintainer's CLAUDE.md): break the subject, see it fail, restore, `git diff` clean. The subject of a
generator test is the generator (`kln90b/generator/`, a helper such as `adjustCourseIndicator`), so that is where
the mutation goes; `vendor/kln90b` is never mutated.

Then run `npm run hardware-files` in `kln90b/`: it rewrites the SPAD.neXt and FSUIPC files that External hardware
offers for download (`kln90b/public/downloads/`) from the new `HEvents.ts`. A changed file means the H events
changed; External hardware is then part of the text work below.

**The STA 3 page always shows the version of the KLN 90B the manual is written against**, the `version` of
`vendor/kln90b/package.json` at the new pin. The screen `pages/sta/sta-3` reads it from there through a mock in its
`screen.ts`, because the source tree holds only a template that kln90b's build fills in. After the full run, compare
the second row of `screens/pages/sta/sta-3/screen.txt` with that `version`. If they differ (the mock no longer takes
hold, the template or `Version.ts` moved), fix the mock in `screen.ts`; never write the version into the screen or
the screen description by hand.

Then run `npm run developer-lists` in `kln90b/`: it rereads the H events, LVars, SimVars, K events and panel.xml keys of
the aircraft developer section and checks `src/data/developers/annotations.json` against them both ways
(`kln90b/generator/README.md`, "Developer lists").

- **It stops with "no entry for the generated name"**: kln90b added or renamed a name. Run
  `npm run developer-lists -- --add-annotations`, then have the new entry annotated from the code (an annotator, not a
  writer of the pilot's manual). A rename also leaves an entry that "names nothing generated"; move its text to the new entry
  and remove the old one.
- **It stops with "names nothing generated"**: a name was removed or renamed. Remove or rename the entry.
- **It stops in the extraction** (a declaration or call in a form it does not know, an LVar it cannot place): the code has a
  new form. Extend the extraction in `kln90b/generator/lib/` and its test; do not weaken the check. Ask the maintainer when
  the new form looks unintended.
- **A generated file under `src/data/developers/generated/` changed**: that is the signal for the text work. Every page of the
  section that shows or names the changed list, and its version history, needs a look; the name check of `npm run build`
  fails on a name a page still uses that the code no longer has.

Commit the screens, the download files, the developer lists and the generator changes before the text work starts, so that writers see the committed screens.

## 3. Update the manual

Collect the changes, as coordinator. You may read the commit messages and the issues to find what changed; only the
writers may not.

- `git -C vendor/kln90b log --oneline <OLD>..<new>`; every `fixes #NN` names a kln90b issue to read.
- `grep -rn "kln90b#NN" kln90b/src kln90b/screens` for every fixed issue: those paragraphs, field explanations and
  comments in screen descriptions describe the old behavior.
- `git diff --stat <BASE> HEAD -- kln90b/screens` (after the screens commit): every changed, added or removed
  `screen.txt` or `map-*.svg`, and every page that shows it (`grep -rln 'screen="<id>"' kln90b/src`).
- `git -C vendor/kln90b diff --stat <OLD> <new> -- <path>` over what a pilot sees, paths inside the submodule:
  `kln90b/pages`, `kln90b/controls`, `kln90b/data/PersistentMessages.ts` (messages),
  `kln90b/settings/KLN90BPlaneSettings.ts` (installation options, told in pilot terms), `kln90b/HEvents.ts` (External
  hardware), `kln90b/data/navdata` and `kln90b/services` (procedures, EFB).
- The major version for the footer (`kln90b/src/components/Footer.astro`).

### Decide what reaches the manual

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

### Writers and reviewers

Record in the coordinator's plan (`kln90b/docs/manual-plan.md` and the package files in `kln90b/docs/plan/`) only what it holds
anyway: the status of each page to rewrite, and in the package's file the screens added or removed. The list of what changed stays in your scratchpad, because writers read
the plan. Then start one writer per page group that has a change which passed, and a
reviewer for each draft, with the prompts of `docs/coordinator-prompt.md` ("Starting agents"; `model` always set,
never a fork). Tell a writer **where** to look (the page, the screen ids, the files and functions that changed, the
`kln90b#NN` comments to resolve), never **what** changed: commit messages, issues and kln90b's `docs/` paraphrase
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
`grep -rn "kln90b#[0-9]" kln90b/src kln90b/screens`, plus any that cite this repository's issues. Read each cited
issue (`issue_read` of the github MCP server). If it was closed as not planned (`state_reason` `not_planned`), the
behavior the paragraph describes stays, so remove the comment and leave the paragraph as it is. Comments on open
issues stay.

## 4. Finish

`npm run build` in `kln90b/` passes without new `[page links]` warnings. Run `npm run screens` once more on the
committed tree: it must leave `git status` clean. Report to the maintainer what moved, which screens changed or went,
which pages were rewritten (or that none was), what changed in kln90b and was left out of the manual with the reason
for each, so that the maintainer can overrule it, and what could not be checked (the tutorial flights are flown by
the maintainer only).
Merge into main only after the maintainer approves, then delete the branch with `git branch -d`.

## Common mistakes

- Taking the newest tag when the newest commit is ahead of it.
- Running one screen through Vitest directly, or editing `kln90b-commit.txt`, to skip the full run.
- Deleting a screen folder but leaving its `<KlnScreen>` on a page (the build fails) or in the plan file.
- Answering a message before the unit has posted it: the screen passes only because it is captured before the
  message comes, and a screen with a few more steps on the same shared state flashes `msg`.
- Passing a writer the content of a commit message or an issue instead of the code to read.
- Starting a writer for every file that changed. A large diff in edge-case handling is no reason for new text; the
  manual gets deeper with every pin move until it reads like the code.
