# CLAUDE.md

This repository is falcon71's GitHub Pages site. Its content is the pilot's manuals of the KLN simulations for
Microsoft Flight Simulator 2024, each an Astro/Starlight site of its own: the KLN 90B in `kln90b/`, served at
https://falcon71.github.io/kln90b/, and the KLN 89B in `kln89/`, so far only a home page for a unit that is not released.
`README.md` says how to build them and how a page shows a screen. (`kln90b/AGENTS.md` is Astro's generic advice.)
Code both sites use lies in `shared/`, which imports nothing from a site or `vendor/` and names no unit
(`shared/README.md`).

**Read [docs/style-guide.md](docs/style-guide.md) before you write, coordinate or review anything.** It is the
specification of the manual and its style guide in one. The aircraft developer section of the site has its own guide,
[docs/developer-style-guide.md](docs/developer-style-guide.md); read it as well before you work on that section.

## Roles

The manual is written in work packages, one coordinator session per package. The maintainer starts each coordinator
session; the coordinator starts researchers, writers and reviewers as subagents and names each one's role in its
prompt (style guide, section 4). The plan in `kln90b/docs/manual-plan.md` and `kln90b/docs/plan/` carries the state from one session
to the next. The prompt for the coordinator is
[docs/coordinator-prompt.md](docs/coordinator-prompt.md). If no role was given and the task touches the manual's text,
ask.

- **A writer never reads a real KLN manual or anything derived from one**: not the reference library, not Claude's
  index of it, not the kln90b project's Claude memory, not a copy found on the web. Writers work from the code and tests in
  the submodule of the manual they work on (`vendor/kln90b` or `vendor/kln89`), the kln90b wiki pages the style guide
  names, and the simulated unit through that manual's screen generator.
  kln90b's other `docs/` files and its issues paraphrase the manual and are not a writer's source (section 4).
- The coordinator and the reviewers may read the manuals (this project's memory says where), but nothing from them is
  ever copied into this repository, an issue or a message to a writer.
- Never put a manual page number ("3-29") into the manual or this repository.

## Rules

- **Never change `vendor/kln90b` or `vendor/kln89`.** They are the pinned kln90b submodules, on its branches `main`
  and `kln89`; a pin moves only by a deliberate commit ("Moving the pin" in `kln90b/generator/README.md` and
  `kln89/generator/README.md`). The kln90b project must not learn about these manuals.
- **The KLN 89B site stays unlinked and `noindex`** until the maintainer says the unit is released.
- Bugs in the simulation go to https://github.com/falcon71/kln90b/issues, errors in the manual to this repository's
  issues, both with the `bug` label after a search for duplicates; a kln90b issue also gets the `KLN 90B` label. Never close an issue. Details: style guide, section 5.
- Commit messages are plain sentences in American English.
