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

## Likely split

The OTH chapter as a package of its own.
