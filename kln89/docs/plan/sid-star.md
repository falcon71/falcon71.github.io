# Package sid-star (10)

SID and STAR procedures; DME arcs. Needs flight-plans. Researcher, writers and reviewer: Opus.
`kln90b/docs/plan/sid-star.md` says how the KLN 90B's pages are built. Kept at the KLN 90B's size.

| Page | Made from | What to check in the code |
| --- | --- | --- |
| SID and STAR procedures (`operation/departures-arrivals`) | `operation/departures-arrivals.mdx` | Same logic (`vendor/kln89/klncore/src/data/navdata/SidStar.ts`). The steps of the selection and their questions (`vendor/kln89/kln89/src/pages/Apt7Page.tsx`, `SidStarSteps.tsx`, `SidStarQuestions.tsx`); where a procedure goes in FPL 0 and what the load deletes and tells (`vendor/kln89/kln89/src/data/ProcedureLoad.ts`); the headers and their questions; editing a procedure's waypoints. The two rules of procedure selection are stated plainly (style guide, section 17). The procedures do not depend on an approval for approaches: check (`vendor/kln89/kln89/src/pages/PageTrees.ts`) |
| DME arcs (`operation/dme-arcs`) | `operation/dme-arcs.mdx` | Same logic (`vendor/kln89/klncore/src/data/flightplan/ArcData.ts`, `ArcEntryMove.ts`); what the pages show of an arc (`vendor/kln89/kln89/src/data/ArcRadial.ts`, `vendor/kln89/kln89/src/pages/Nav4Page.tsx`, `vendor/kln89/kln89/src/controls/FlightplanList.tsx`). The drawings of the KLN 90B page are copied |

## Pin differences to expect

The KLN 89's pin has several fixes of DME arcs that the KLN 90B's pin lacks. DME arcs is the page where the two
manuals will differ most for that reason; each such place gets its mark (house rules, section 3, "Two pins").
