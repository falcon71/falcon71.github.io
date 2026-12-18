# Package dev-packaging (D6)

Hot swapping; Package detection; Bundling the unit with your aircraft; 3D models; then the seam check of the whole
section. Written by one writer (Sonnet) from the survey, without a separate researcher; reviewed in two passes, facts
(Opus) and cuts (Opus). The coordinator checked the fixes.

## As written (2026-12-17)

No page shows a screen. Only Hot swapping has a version history.

- **Hot swapping** (`developers/hot-swapping`): the LVar; While the unit is disabled (`#while-the-unit-is-disabled`, with
  the claim at load); When the unit is put back (`#when-the-unit-is-put-back`); Version history.
- **Package detection** (`developers/package-detection`): the wiki's snippet unchanged, the panel.cfg entry,
  `L:KLN90B_Installed`. No headings.
- **Bundling the unit with your aircraft** (`developers/bundling`): the steps and two cautions. No headings.
- **3D models** (`developers/3d-models`): one sentence. The aircraft the wiki names is left out.

## Decisions

- **Three paths name the folder of a bundle**, one more than the wiki says: `KLN90B.html` loads `KLN90B.js` by an absolute
  path. The other two are `BasePath` and the panel.cfg entry. **Checked at every pin move.**
- **A bundle needs no package detection.** The wiki lets a developer point the detection at the bundled copy; it then
  always succeeds, so the page says to link the copy directly.
- The body of Hot swapping leaves out what few aircraft meet: the last picture that stays on the screen, the first
  deviation after the unit is put back, a power loss while disabled, the dropped EFB route (version history only).
- The wiki's statements about the `flightplan` folder and the SET 10 page are not borne out by the code and are left out.
- `KLN90B_NOKLN90B`, `KLN90B_int` and `KLN90B_GPS_Model` are on the allow list of the name check.

## Open for the maintainer

- **To try in the simulator:** the whole bundle procedure (nobody has tried the edited script line of `KLN90B.html`), and
  the package detection without the package: the snippet takes the HTTP status 0 for "installed", so the stand-in never
  shows if the simulator answers a missing file with 0.

The pages were approved by the maintainer on 2026-12-17.

## Filed

- kln90b#609: a unit disabled at load claims the GPS and resets the GPS SimVars before it honors `L:KLN90B_Disabled`. Hot
  swapping describes it and carries the hidden comment.
- kln90b#610: a unit put back while it is off leaves the GPS SimVars of the other unit in place. On no page.

## The seam check of the section

- Every link and anchor of the built site resolves.
- Adding the unit, panel.xml, Controls and Variables were read for the rule "Understandable before short", which is newer
  than they are, and their crammed sentences were split. The LVars that change a key have a sentence each now.
- Contradictions mended: panel.xml gave the ARM and ACTV annunciators without the value 3 of `GPS APPROACH MODE`;
  Variables gave the RS-232 LVar the message annunciation; panel.xml pointed to a mark "gated" that Variables does not
  have. The comment of the sample panel.xml says `DataInterface` is used by the failure simulation only; the sample stays
  as committed and the key's entry names the LVar that needs it.
