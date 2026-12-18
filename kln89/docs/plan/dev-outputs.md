# Package dev-outputs (D4)

CDI/HSI; RMI; Autopilot; External annunciators. Needs dev-lists. Writer: Sonnet. Reviewers: facts (Opus), cuts.
`kln90b/docs/plan/dev-outputs.md` says how the KLN 90B's pages are built; CDI/HSI there is the example of a topic
page.

| Page | Made from | Carry-over, and what to check in the code |
| --- | --- | --- |
| CDI/HSI (`developers/cdi-hsi`) | `developers/cdi-hsi.mdx` | Copy and rework. The TO/FROM variable has a state the KLN 90B's lacks (`vendor/kln89/kln89/src/data/ToFromOutput.ts`); the course input is the same (`vendor/kln89/klncore/src/inputs/IndicatorInputs.ts`); the unit sets no course on the indicator, so the KLN 90B page's part on the course output goes; the deviation and flags in `vendor/kln89/kln89/src/data/NavOutputs.ts` |
| RMI (`developers/rmi`) | `developers/rmi.mdx` | Copy with name changes; the KLN 90B page's sentence on a failed output goes |
| Autopilot (`developers/autopilot`) | `developers/autopilot.mdx` | Copy and rework. No roll steering, so the page's alternatives are fewer and its opening sentence changes; the output for a flight control system on the final approach is new (`vendor/kln89/kln89/src/LVars.ts`, `vendor/kln89/kln89/src/data/NavOutputs.ts`); the heading input serves the map and the wind, not steering (`vendor/kln89/kln89/src/settings/KLN89BPlaneSettings.ts`) |
| External annunciators (`developers/external-annunciators`) | `developers/external-annunciators.mdx` | Copy and rework. No key says which annunciator or switch is installed; the approach switch works without one (`vendor/kln89/kln89/src/pages/MainPage.tsx`); no external switch for leg and OBS mode, the unit has a button; the lamp of the altitude alert is new |

The anchors are the KLN 90B's where the section stays (`#course-input-and-output`, `#deviation-and-flags`,
`#switches`, `#annunciators`); `#roll-steering` goes.

Each page gives its own Self Test values and links Adding the unit, `#testing-the-integration`, once.
