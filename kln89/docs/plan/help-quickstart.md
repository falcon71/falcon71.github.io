# Package help-quickstart (16)

Quickstart; External hardware; FAQ and troubleshooting; Known limitations; Contact. Needs messages: these pages
summarize the others. Writers: Sonnet. Reviewer: Opus. `kln90b/docs/plan/getting-started.md` and
`kln90b/docs/plan/help.md` say how the KLN 90B's pages are built.

| Page | Made from | Notes |
| --- | --- | --- |
| Quickstart (`getting-started/quickstart`) | `getting-started/quickstart.mdx` | The same four things in a few sentences each, for another front panel and screen (style guide, section 17, "Quickstart"). **The knob demo** walks the KLN 89's page tree with one pair of knobs: `kln89/src/components/KnobDemo.astro`, built ahead of this package. The page exists as a bare page around it, to test it; this package makes the page anew from the KLN 90B's and records the pair (house rules, section 3) |
| External hardware (`help/external-hardware`) | `help/external-hardware.mdx` | The events are names of the KLN 90B (developer section, Adding the unit); the download files are written from the KLN 89's events by the module of dev-tooling. Which tools and community projects of the KLN 90B page serve the KLN 89 is a question for the maintainer |
| FAQ and troubleshooting (`help/faq`) | `help/faq.mdx` | Each question is kept, reworked or dropped by whether a pilot of the KLN 89 would ask it; the two rules of procedure selection stay |
| Known limitations (`help/known-limitations`) | `help/known-limitations.md` | By the KLN 90B's rules (house rules, section 6; style guide, section 10): what the simulation does not do that a pilot might expect, each entry kept, reworked or dropped by whether it holds for the KLN 89, and what the KLN 89 has not built added. The source is the code and the maintainer, not the wiki page, which is the KLN 90B's |
| Contact (`help/contact`) | `help/contact.md` | A plain copy |

## Decisions after the research (2026-12-29)

No new screens: the pages show screens that exist. No drawings.

**Quickstart.** The sections and headings of the KLN 90B's, with "The screen" in place of "The two sides of the screen". Screens:
`power-on/self-test`, a NAV 1 screen of `pages/nav/` with explained fields, `pages/set/set-6-cursor` (the minimum runway length, the KLN 90B's
example), `direct-to/ident-entry`. The walk to the first page is the one of a normal installation. Added in the manner of the page: fields that
<kbd>CLR</kbd> changes, in a sentence or two with the link to `/kln89/unit/controls-and-display/#fields-that-clr-changes`. The knob demo shows a name
and a marker for NAV 4, where the unit shows neither; the text beside the demo says so in a clause. Tutorial flight 1 is linked as planned
(`getting-started/tutorial-1`, the next package).

**External hardware.** Only SPAD.neXt and FSUIPC, no other tool, video or project (maintainer, 2026-12-29). The download files are
`/kln89/downloads/KLN89-SPADneXt-Events.xml` and `/kln89/downloads/myevents.txt` (`npm run hardware-files`). They list each event under a name that
says what the control is (`KLN89_OBS` sends `H:KLN90B_LeftLargeKnob_Left`), because the unit answers to borrowed names; the page says so in pilot terms and
gives both names. No brightness: the unit has no event and no variable for it.

**FAQ.** The KLN 90B's questions in its order, each with the answer that is true here. The case that `Leg` shows although the
unit is in OBS mode was tried in the sequencing answer and removed: no waypoint is active then, so it does not answer the question. No question about the nearest airport or the local time: the NRST button and SET 2 answer those by themselves.

**Known limitations.** Kept: the search by name, widened to VORs and NDBs. Reworked: the airport data the simulator lacks (here the fuel line and the radar
mark of APT 3). Added: no controlling facility on SUA 2 and in the airspace messages. Dropped: the safe altitudes from terrain alone and the
outline of the map (neither holds), the refresh of the screen (nothing says how the real KLN 89 redraws), Xbox (the package installation).

**Contact.** A plain copy. The overview of the aircraft developer section gets the KLN 90B's sentence that links it.

## Sections as written (2026-12-29)

- **Quickstart** (`getting-started/quickstart.mdx`): `#turning-the-unit-on`, `#the-screen`, `#selecting-a-page`, `#changing-a-field-with-the-knobs`,
  `#entering-a-value-with-ent`, `#the-controls-in-the-simulator` (keyboard mode only: no mouse case exists here), `#where-to-go-next`. The NAV 1 screen is
  `pages/nav/home-nav-1`. The Good to know box has no warm-up (house rules, section 6).
- **External hardware** (`help/external-hardware.mdx`): `#the-events` with a table of every event (control, event, name in the files), `#spadnext`, `#fsuipc`.
  When the unit gets names of its own, dev-identity goes over the table, the example names and the download files.
- **FAQ** (`help/faq.mdx`): the KLN 90B's questions and anchors, except `#why-does-the-self-test-page-show-fail`.
- **Known limitations** (`help/known-limitations.md`): `#no-search-of-an-airport-by-name-or-city`, `#no-fuel-or-radar-data-on-apt-3`,
  `#no-controlling-facility-for-airspaces`.
- **Contact** (`help/contact.md`).

## Changes to earlier pages

- `developers/index.mdx`: the sentence that links Contact.
- Changes for both, in the KLN 90B manual: the FAQ says which text shows an expired database at a power-on and which one in flight; Known limitations names
  VORs and NDBs beside the airports in the search by name.
