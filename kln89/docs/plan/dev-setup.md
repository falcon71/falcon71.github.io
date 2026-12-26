# Package dev-setup (D2)

Adding the unit to an aircraft; Differences from the KLN 90B. Written 2026-12-26, from the KLN 90B's developer pages and the code at
the pin. No role read a real manual.

## Adding the unit to an aircraft (`developers/adding-the-unit`), as written

Made from `kln90b/src/content/docs/developers/adding-the-unit.mdx`; the sentences carried over are word for word.

- Before the first heading: the panel.cfg entry; the part of the panel the display takes (added: the KLN 89 does not fill it);
  the power knob; the caution on `ATC MODEL`.
- panel.xml: the sample and the caution on `<Name>`, which is `KLN89`.
- Names shared with the KLN 90B (`#names-shared-with-the-kln-90b`, planned as `#borrowed-names`; the reviewer found that no developer looks for
  "borrowed"): what is the unit's own, that only one of the two packages can be installed, and what an aircraft that loads the installed
  KLN 90B package does. An aircraft that bundles the KLN 90B is not covered by that sentence; Differences says what it does.
- Testing the integration (`#testing-the-integration`), with the screen `power-on/self-test`, the first of the section.

## Differences from the KLN 90B (`developers/differences`), as written

A new page, read as one and not against a source. Tables by subject (the link to the page with the detail, the KLN 90B, the KLN 89), with
the computed lists below the table they belong to: Package and screen, panel.xml, Controls, Outputs, Inputs, Flight plan, Failures.

- A cell says what the unit does and then what the aircraft does about it. The page has no advice for an aircraft that takes both units
  (maintainer, 2026-12-26; house rules, section 7, "One unit in an aircraft").
- The rows on cross-track error, roll steering and EFIS data are worded as the maintainer corrected them (2026-12-26).
- Left out, because an integration does not go wrong without them: the variation the magnetic outputs follow near an approach, the
  status line messages on the message annunciator, the times that are not written (the computed list has the names), the second sound of
  the KLN 90B, the integrity warning and the annunciator keys (in the lists), and the SimVars only the KLN 90B reads.
- **The page is looked at after every pin move of either unit.** The hand-written rows that rest on a pin difference are
  Planner id (`FlightPlannerId`) and `L:KLN90B_AltAlert`: the KLN 90B on the KLN 89's branch has both. When the KLN 90B's pin moves there,
  the computed lists lose them by themselves and these rows go by hand.
- The links into the pages of dev-lists, dev-outputs and dev-features are planned. The seam check of dev-features goes through every row.

## The screen `power-on/self-test`

The id of the KLN 90B's. The package power-on owns it from here on (`power-on.md`). The aircraft stands at KSEA by `flyAircraft` with a ground speed of
0; with the boot position alone the page shows an altitude of -1 ft and no course.

## Notes

- Nothing was tried in the simulator. Which files win when both packages are installed, and whether the simulator's default
  autopilot or ATC misses the SimVars the KLN 89 does not write, cannot be settled from the code.
