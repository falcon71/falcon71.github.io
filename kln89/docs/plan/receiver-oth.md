# Package receiver-oth (13)

GPS reception and RAIM; Inside the GPS simulation; the OTH chapter. Needs vnav-alerts. Researcher and writers:
Sonnet. Reviewer: Opus. `kln90b/docs/plan/sta.md` and `kln90b/docs/plan/fuel-air-data.md` say how the KLN 90B's
pages are built.

| Page | Made from | What to check in the code |
| --- | --- | --- |
| GPS reception and RAIM (`operation/gps-receiver`) | `operation/gps-receiver.mdx` | Same logic: the receiver is the core's (`vendor/kln89/klncore/src/gps/`). The page names and the texts of the states change; the pilot can take a satellite out of the solution (`vendor/kln89/kln89/src/pages/Oth2Page.tsx`): new. Fast acquisition is a setting of the unit's page of fictitious settings |
| Inside the GPS simulation (`operation/gps-simulation`) | `operation/gps-simulation.mdx` | The nearest to a plain copy in the manual: the model and every number of it are the core's. Its part on the failures goes, with the drawings of the failures; the other drawings are copied. Check that the unit feeds the model the same way (`vendor/kln89/kln89/src/KLN89BPlatform.ts`) |
| OTH chapter (`pages/oth`) | `pages/sta.mdx`; `pages/oth.mdx` | The receiver's pages and the software status (`Oth1Page.tsx` to `Oth3Page.tsx`, `Oth6Page.tsx`, `vendor/kln89/kln89/src/data/RaimIntervals.ts`) from the STA chapter; the list of user waypoints and of remarks (`Oth4Page.tsx`, `Oth5Page.tsx`) and the pages of the fuel computer and the air data computer (`FuelPages.tsx`, `AirdataPages.tsx`, `vendor/kln89/klncore/src/inputs/`) from the OTH chapter. Which pages a unit has, and their numbers, depend on the installation (`vendor/kln89/kln89/src/pages/PageTrees.ts`): the chapter's first section, as in the KLN 90B's. The KLN 90B's pages for flight service and Center are Nearest's |

The RAIM prediction shows its result in another form than the KLN 90B's page; its section is written anew.

## Sections

As written (2026-12-29). Headings and anchors are the KLN 90B's where the section exists there. The package was worked in one session, with one
writer per page.

### GPS reception and RAIM (`operation/gps-receiver.mdx`, `sidebar.order` 11)

Owns the GPS states, the acquisition and its times, NAV ready as a state, losing the position, real and fast acquisition, the altitude
input, the estimated position error, RAIM, its prediction as a task, the receiver's messages.

- Every section of the KLN 90B page: `#acquiring-satellites`, `#the-gps-states`, `#losing-the-position-in-flight`,
  `#real-and-fast-acquisition` (SET 12), `#the-altitude-input`, `#the-estimated-position-error`, `#raim`, `#predicting-raim`,
  `#messages-of-the-receiver`, `#checking-the-receiver-in-flight`.
- The clauses and messages on found errors, failures, lost coverage, a corrected clock and a distant first position go.
- The deselection of a satellite: one sentence and the link to the OTH chapter.
- A unit that has never navigated under `Real` was measured on both units at three places (20 to 27 minutes, outliers to 43). In the table, almanac data 6 months old stays at about 20 minutes.

### Inside the GPS simulation (`operation/gps-simulation.mdx`, `sidebar.order` 12)

The KLN 90B's sections without `#the-simulated-failures-in-the-model`; `#the-prediction-on-oth-3`. Eight drawings.

### OTH chapter (`pages/oth.mdx`, `sidebar.order` 11)

Owns the pages, their fields, which pages a unit has, how OTH 3 behaves, deselecting a satellite, the fuel on board and the fuel reserve.

1. `The OTH pages: which pages your unit has`: the table of the installations.
2. `OTH 1: GPS state and estimated position error`, with `While the unit has no position` (OTH 1 and OTH 2).
3. `OTH 2: satellites`, with `Deselecting a satellite`.
4. `OTH 3: RAIM prediction`, with `Calculating`, `Without a destination or an ETA`, `More than one interval`, `What the result means for an approach`.
5. `OTH 4: user waypoints` (the task stays on User waypoints); `OTH 5: waypoints with remarks` (deleting remarks).
6. `OTH 6: software status`, the official term of this unit.
7. `OTH 7: fuel on board and fuel required`, with `Entering the fuel on board`, `Setting the fuel reserve`; `OTH 8: endurance and range`;
   `OTH 9: fuel flow`; `OTH 10: fuel used`.
8. `OTH 11: true airspeed and wind`; `OTH 12: temperatures and altitudes`; `The air data pages without a fuel management system`.
9. `Where the OTH pages are used`.

## Screens

In `pages/oth/` unless said. By the writer of GPS reception and RAIM: `oth-1-nav`, `oth-1-acq`, `oth-2-nav`, `oth-2-acq`,
`oth-2-deselected`, `oth-3-computing`, `oth-3-result`, `oth-3-entry`, `oth-3-no-info`, `oth-3-intervals`, `oth-3-intervals-2` (the unit's
prediction set up in the description), `oth-6`, `gps/raim-not-available`. By the writer of the OTH chapter: `oth-5-remarks`,
`oth-5-delete-question`, `oth-7`, `oth-7-reserve`, `oth-7-fob-entry`, `oth-7-reserve-entry`, `oth-8`, `oth-9-single`, `oth-9-twin`,
`oth-10-single`, `oth-10-twin`, `oth-11`, `oth-11-no-heading`, `oth-12`, `oth-7-air-data`.

Not staged naturally: a prediction with more than one interval (the simulated sky gave no gap in RAIM over a day at any place tried), and a loss of the
position by the attitude of the aircraft. The screens of both sites fly the test harness's orbits of 2022, not the shipped ones of 2026; no sentence depends on it.

## Changes for both, made in the KLN 90B manual

Same behavior in both pins, so no marks. GPS reception and RAIM: more than 20 minutes in the summary, the first flight with the unit, the 150 seconds only without new
almanac data, `FAST` within about 30 seconds. Inside the GPS simulation: the orbits are of 29 November 2026, the first fix with three satellites and the
altitude input, `FAST` chosen without a position.

## Notes from other packages

All used (2026-12-29).

## Changes to earlier pages

None had to be cut back; all planned anchors into the three pages exist now.

## Bug candidates

For the maintainer's approval, found at 1acd5b1d, the newest commit (2026-12-29); no duplicate among the issues. Paths are below `vendor/kln89/klncore/src/`.

- `RAIM Not Available` `Cross Check Position` goes when the position is lost, and the unit then shows no message at all (`data/ReceiverIntegrityMessages.ts`, `raimLost`; staged). KLN 89 only: the KLN 90B has a message for the lost position. GPS reception and RAIM,
  `#losing-the-position-in-flight`, describes it ("no message tells you").
- OTH 1 reads `INIT` instead of `ACQ` at once when the position is lost by deselecting satellites (`gps/ReceiverStatus.ts`, end of `receiverState`; staged). No page describes it; `#losing-the-position-in-flight` says `ACQ`.
- Not proposed: `Fast` chosen during a normal search is up to 20 seconds slower than at a power-on; `Headwind` and `Tailwind` are the groundspeed less the true airspeed, a decision of the code.
