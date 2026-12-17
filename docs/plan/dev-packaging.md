# Package dev-packaging (D6)

Hot swapping; Package detection; Bundling the unit with your aircraft; 3D models; then the seam check of the whole
section (`docs/coordinator-prompt.md`, "The seam check", for the section: links and anchors, the name check, the
planned anchors of the index, numbers said twice). Writers: Sonnet. Reviewers: facts (Opus), cuts. Example: CDI/HSI.
The wiki's combined page "Hot Swapping and Package Detection" is split, because the two tasks have different readers.

## Hot swapping (`developers/hot-swapping`)

Short. `L:KLN90B_Disabled` 1 or 0, polled every 100 ms (`SimVarSync.ts:47`). While disabled (`Hardware.ts` :6-24)
the unit processes no H event (power and brightness included), writes no GPS SimVar, releases `GPS OVERRIDDEN`
(with `WriteGPSSimVars`), writes nothing to the planner, answers no EFB request and runs no calculation; it still
zeroes its LVars on a power loss and follows the electricity SimVar; on resume it claims `GPS OVERRIDDEN` and mirrors
FPL 0 once (`SimVarSync.ts` :95-103). The override LVars for other run-time switches: link panel.xml
`#changing-keys-at-run-time`. The wiki's "drop me a message" goes (guide, section 5).

## Package detection (`developers/package-detection`)

Medium, mostly the wiki's snippet as it stands, credits included (pms50.com). Check every name against the code:
template id `KLN90B`, `registerInstrument('kln-90b', …)` (`KLN90B.tsx` :35, :70), element ids, `KLN90B.js` and
`KLN90B.css`, the probe file `Assets/gps_ephemeris.json`, which only the release contains (the build generates it,
`tools/ephemeris/layout.mts:5`; it is not in `resources/`). `L:KLN90B_Installed` is written by the snippet and read by
nothing in the unit (the name check's allow list).

## Bundling the unit with your aircraft (`developers/bundling`)

Short. Copy `html_ui/Pages/VCockpit/Instruments/NavSystems/GPS/KLN90B` of the release with `Assets/` into the
aircraft's package, list the files in its `layout.json`, set `BasePath` (default
`html_ui/Pages/VCockpit/Instruments/NavSystems/GPS/KLN90B`, `KLN90BPlaneSettings.ts:137`; used for the `Assets`
JSON files, `Gps.ts` :505-506, `MSA.ts:136`). Describe the release zip, not `resources/`. The license: one link.

## 3D models (`developers/3d-models`)

Two sentences: the links of the wiki page "3D Model", named as the wiki names them (guide, section 8).

## Settled in the package session (2026-12-17)

- No researcher: one writer (Sonnet) for the four pages. No screen, no drawing. Hot swapping has the only version
  history.
- **Hot swapping** opens with the LVar and its values, then what the developer must know while the unit is disabled
  (outputs that keep their last values, events ignored, power), then the resume. Nothing about ticks or the inside.
- **Bundling: the wiki misses a path.** `resources/.../KLN90B.html` loads `KLN90B.js` by an absolute path
  (`/Pages/VCockpit/Instruments/NavSystems/GPS/KLN90B/KLN90B.js`), so a copy in another folder loads the script of the
  separately installed package, or nothing. `KLN90B.css` and its fonts are relative. Three paths then name the folder:
  that line, `BasePath` and the panel.cfg entry; with package detection, those of `KLN90B_int.html` instead of the
  first. The wiki's example of `BasePath` shows the default path, which is wrong for a bundle.
- **Package detection** shows the wiki's snippet as it stands and names what the developer replaces.

## Version history (pointers; derive from the tags)

Hot swapping 2.3.0: Changed H events ignored, planner and EFB silent, `GPS OVERRIDDEN` released while disabled
(e221d7c9, 49983d9b, ff9cc1ad, 7bd2829d, b711a0d7, e6e1e5d6); Fixed the index above the count that crashed the
simulator at a hot swap (2ef3e04c); Added `L:KLN90B_HeadingInput` as an override (c2c63af5). Package detection,
Bundling, 3D models: no change found (2.3.0 generates `gps_ephemeris.json` at build, same path, d3b8b4a8: no entry
unless the page lists files).

## Where the wiki and the code disagree

The pages follow the code; nothing is filed for the wiki, which this section supersedes (maintainer, 2026-12-14).

- Wiki Bundling: flight plan import is disabled on the SET 10 page and the `flightplan` folder must not be copied;
  the code has neither (`Set10Page.tsx`; the route import is `KlnEfbLoader.ts`). Do not repeat it.
- Wiki Hot swapping: "suspend all internal loops"; the code does more (above). Incomplete, not wrong.

## Notes from dev-setup (2026-12-14)

- Hot swapping: in 2.3.0 `SimVarSync.setDisabled` also re-syncs the flight planner and the failed ports on resume
  (`SimVarSync.ts:95-103`); compare with v2.2.0 for the version history.

## Notes from dev-lists (2026-12-14)

- **Hot swapping, `L:KLN90B_Disabled`:** while it is 1 the unit takes no H events (power and brightness included),
  writes no GPS SimVars and runs no calculations, so its `L:KLN90B_*` outputs keep their last values until the unit
  loses power, when they go to 0 (`KLN90BCore.onInteractionEvent`, first lines; `TickController.setupLoops`;
  `SimVarSync.setDisabled`; the comment in `Hardware.ts`). `SimVarSync` keeps polling every 100 ms. The Variables page
  carries the LVar's section but leaves this behavior to Hot swapping; link `/kln90b/developers/variables/#lkln90b_disabled`.
- `TransmitterStatus.ts` (its doc comment): the transmitted LVars keep their values while disabled.

## Notes from dev-outputs (2026-12-15)

- The seam check of the section also reads the pages written before the rule "Understandable before short" (developer
  guide, section 5; Adding the unit, panel.xml, Controls, Variables) for crammed sentences, and for sentences that end
  in "do not" without saying what happens instead. Example: the opening sentence of LVars on Variables.

## Notes from dev-features (2026-12-16)

- **Hot swapping:** while disabled the unit writes no `kln90b` planner, does not answer the EFB's route request and drops
  a route the EFB sends, which it does not load on resume (`WTFlightplanSync.ts`, `KlnEfbSaver.ts`, `KlnEfbLoader.ts`; all
  new in 2.3.0: ff9cc1ad, 7bd2829d, 49983d9b). Flight plan has it in its version history only; link it from there
  if the page explains it. On resume it mirrors FPL 0 once.
- The seam check of the links found two dead ones, both to pages of this package: panel.xml links Bundling, Variables
  links Hot swapping.
