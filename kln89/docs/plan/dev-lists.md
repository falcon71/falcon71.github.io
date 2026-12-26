# Package dev-lists (D3)

panel.xml; Controls; Variables: the three reference pages. Needs dev-tooling. Writer: Sonnet. Reviewers: facts
(Opus), cuts (Sonnet or Opus). `kln90b/docs/plan/dev-setup.md` and `kln90b/docs/plan/dev-lists.md` say how the
KLN 90B's pages are built; the forms stay (developer guide, section 6).

## panel.xml (`developers/panel-xml`)

Made from `kln90b/src/content/docs/developers/panel-xml.mdx`. Copy and rework: the set of keys differs. It becomes
the example of a developer page made from the KLN 90B's, once approved.

- The sample, then a section per key held to the generated list, then Invalid values, Switching the GPS SimVars off,
  Changing keys at run time, Troubleshooting. The anchors are the KLN 90B's.
- To check in the code (`vendor/kln89/kln89/src/settings/KLN89BPlaneSettings.ts`, `vendor/kln89/klncore/src/settings/PanelXmlReader.ts`,
  `vendor/kln89/kln89/src/SimVarSync.ts`, `vendor/kln89/kln89/src/controls/PanelXmlErrorPage.tsx`): the keys that depend on another key and
  are reported as a problem without it; which keys have an override LVar; what the key for the GPS SimVars also
  switches (the flight planner, the answer to the EFB).
- No version history before version 1.0 of the unit (house rules, section 7).
- The section on `Output.WriteGPSSimVars` of the KLN 90B page has a note about one variable that is written partly
  regardless; the reason given there is the KLN 90B's and is checked anew (`vendor/kln89/kln89/src/SimVarSync.ts`).

## Controls (`developers/controls`)

Made from `kln90b/src/content/docs/developers/controls.mdx`. Copy and rework: one pair of knobs, one cursor button,
buttons the KLN 90B does not have, each with the event it takes (`vendor/kln89/kln89/src/HEvents.ts`; the dispatch in
`vendor/kln89/kln89/src/KLN89BCore.ts`). A section per generated event, as on the KLN 90B page. The internal events are not
listed. The names of the controls are the code's, entered in the word list as unchecked (`dev-setup.md`).

## Variables (`developers/variables`)

Made from `kln90b/src/content/docs/developers/variables.mdx`. Copy and rework: a section per LVar of
`vendor/kln89/kln89/src/LVars.ts`, the names with the default prefix; the SimVars and K events by name, generated. To check: the
values of the TO/FROM variable (`vendor/kln89/kln89/src/data/ToFromOutput.ts`), the LVars the KLN 90B's site lacks,
what is written whatever the key for the GPS SimVars says (`vendor/kln89/kln89/src/Interconnect.ts`, `vendor/kln89/kln89/src/data/NavOutputs.ts`).

## Notes from the planning session

- The survey read a `console.log` of every event the unit receives (`vendor/kln89/kln89/src/KLN89BCore.ts`, the event handler).
  The KLN 90B's code has the same line, so it is no finding of the KLN 89 alone and nothing for a page.

## Notes from dev-tooling

- **SimVars the unit lists as read and never reads:** `GROUND VELOCITY` and `PLANE ALT ABOVE GROUND`, both of the receiver model (`source`
  `receiver`): the code that reads them does not run in this unit. The Variables page of the KLN 90B lists the first one among the
  SimVars the unit reads. Decide for the KLN 89 page whether the receiver's reads are shown at all
  (`<DeveloperNames list="simVarsRead" source="..." />`), and treat the KLN 90B page the same (a change for both).
- `L:KLN90B_HeadingInput` starts as true only with `Input.Airdata.IsInterfaced` true as well
  (`vendor/kln89/kln89/src/settings/KLN89BPlaneSettings.ts`).
- `Input.Airdata.BaroSource` and the keys below `Input.FuelComputer` other than `IsInterfaced` stand in the sample only inside a
  comment. The page shows the sample unedited.
- The groups of the generated H events are the headers of the code; `BUTTONS` holds the OBS and NRST events, whose names say
  "LeftLargeKnob".
- **kln90b#617** (filed 2026-12-26): with `Input.AltimeterInterfaced` false and
  `Input.Airdata.IsInterfaced` true, the unit has the altitude of the air data computer, but the condition of `Altitude Fail`
  (`vendor/kln89/kln89/src/KLN89BCore.ts`, where `ModeMessages` is made) and the Self Test page
  (`vendor/kln89/kln89/src/pages/startup/SelfTestPage.tsx`) test the first key alone. The entries of both keys on panel.xml describe
  what the pin does and carry the comment with the issue.
- **kln90b#618** (filed 2026-12-26): at a start with the engine running the unit reads `FUEL TOTAL QUANTITY WEIGHT` instead of
  the `EX1` variable. The annotation of that SimVar describes the pin. JSON holds no comment, so the page that shows or names the
  SimVar carries `{/* kln90b#618: ... */}`, and the annotation goes when the fix lands.

## Notes from dev-setup

Read in the code by its researcher and its facts reviewer; check before writing. Paths below `vendor/kln89/kln89/src/` unless named.

- **`L:KLN90B_HeadingInput`** has an effect only when panel.xml sets `Input.HeadingInput` and `Input.Airdata.IsInterfaced`
  (`SimVarSync.ts`, `tick`). The KLN 90B page's text on the LVar does not hold.
- **Dependent keys without their `IsInterfaced`** (`Input.Airdata.BaroSource`, the keys of `Input.FuelComputer`) and
  `Input.HeadingInput` without the air data computer are listed on the error page; the KLN 90B ignores the first two in silence
  (`settings/KLN89BPlaneSettings.ts`). An unknown key is ignored without an entry (`vendor/kln89/klncore/src/settings/PanelXmlReader.ts`).
- **`FOBTransmitted` and `FuelUsedTransmitted` both false:** no entry on the error page, and the entered fuel on board is not
  counted down (`vendor/kln89/klncore/src/inputs/FuelComputer.ts`, `countDownEnteredFob`). The KLN 90B reports it. Filed as **kln90b#619** (2026-12-26);
  the entries of the two keys describe the pin and carry the comment with the issue.
- The KLN 90B's Troubleshooting entries on `BasePath`, MOD 1 and `Output.ObsTarget` go.
- **The OBS event** toggles the mode at every event, and does nothing while a start-up page shows (`pages/MainPage.tsx`).
- **`L:KLN90B_Rs232OutputTransmitted`** needs no key: it is true from the Self Test page on, or from the first page after a start with
  the engine running, until the power-off (`pages/PageManager.ts`).
- Differences links the sections of the two left outer knob events (`#hkln90b_leftlargeknob_left`, `#hkln90b_leftlargeknob_right`), keys
  by their anchors and `#invalid-values`.
