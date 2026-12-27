# Package dev-features (D5)

Flight plan; Altitude alert sound; Hot swapping; Package detection; the seam check of the section. Written 2026-12-27 from the KLN 90B's
pages of the same names and the code at the pin b123f9fa, by one writer without a separate researcher; reviewed in two passes, facts and
cuts, and the fixes checked once more. No role read a real manual. Approved by the maintainer 2026-12-27.

## As written

No page shows a screen, and none has a version history or a troubleshooting section.

- **Flight plan** (`developers/flight-plan`): the snippet, `Output.WriteGPSSimVars` and `FlightPlannerId`; Plan 0 (`#plan-0`, with the limit
  of 25 waypoints); Direct-to (`#direct-to`, OBS mode included); SimVars (`#simvars`); EFB (`#efb`).
- **Altitude alert sound** (`developers/altitude-alert-sound`): the one sound the unit plays, `Output.AltitudeAlertEnabled`, the caution;
  Volume (`#volume`); Self Test (`#self-test`).
- **Hot swapping** (`developers/hot-swapping`): the LVar; While the unit is disabled (`#while-the-unit-is-disabled`, with what it does while it
  loads); When the unit is put back (`#when-the-unit-is-put-back`).
- **Package detection** (`developers/package-detection`): the snippet, the panel.cfg entry, `L:KLN90B_Installed`, and that the snippet cannot
  tell the two units apart. No headings.
- **The home page** has the section "Aircraft developers" with the link to the overview, as the KLN 90B's (maintainer, 2026-12-27).

## Decisions

- The EFB section does not name `Approval`: without `Approach` the unit loads no approach, from no source. The row of Differences links
  the key's entry on panel.xml.
- In the snippet of Package detection only the unit's name in comments and texts changed. Its stand-in still gives the address of the
  kln90b repository, which holds the KLN 89 as well; the package installation looks at it again when there is a release.
- Left out: that `L:KLN90B_AltAlert` still lights for a few seconds at an alert when the sound is missing from sound.xml; that a disabled unit
  still follows `Input.ElectricitySimVar`; that it does not answer the EFB (on the KLN 90B site in the version history only).

## The paragraph on loading in Hot swapping (kln90b#609)

The unit reads `L:KLN90B_Disabled` only after its boot. Until then it also writes FPL 0 to the planner and live GPS SimVars, when the engine
runs at load (run in the unit's test harness). It is the cause of kln90b#609 and got no issue of its own. The issue was closed on
2026-12-27, but no pushed commit had the fix. **At the next pin move:** check that the fix covers the KLN 89, the planner
(`WTFlightplanSync` in `kln89/src/KLN89BCore.ts`) as well as the claim, then take the paragraph out. The KLN 90B's page says "Right after"
at the same place; its paragraph goes with the same fix.

## The seam check of the section

- Every link and anchor of the built site resolves, except those to pages of the pilot's manual that are not written yet.
- Every row of Differences was read against the pages. Three links went to a section that did not say what the row says (Direct-to outside
  FPL 0, Lamp test, Brightness) and were corrected; Approaches from the EFB links panel.xml.
- The overview lists the pages in the order of the index.

## Notes

- Nothing was tried in the simulator: the snippet of Flight plan with the KLN 89's id, and the package detection with the KLN 89's package.
- `npm run drift` still lists the home page as "Not recorded"; the package site decides on it (`site.md`).
