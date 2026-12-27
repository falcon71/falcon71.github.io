# Package dev-lists (D3)

panel.xml; Controls; Variables: the three reference pages. Written 2026-12-27 from the KLN 90B's pages of the same names and the code at
the pin b123f9fa. No role read a real manual. The forms are the KLN 90B's (`kln90b/docs/plan/dev-setup.md`, `kln90b/docs/plan/dev-lists.md`; developer guide,
section 6). In review with the maintainer.

## panel.xml (`developers/panel-xml`), as written

The example of a developer page made from the KLN 90B's, once approved.

- The sample; Keys (`#keys`), a section per generated key, the anchor its path without dots (`#approval`, `#inputheadinginput`); Invalid values
  (`#invalid-values`); Switching the GPS SimVars off (`#switching-the-gps-simvars-off`); Changing keys at runtime (`#changing-keys-at-runtime`);
  Troubleshooting (`#troubleshooting`).
- The unit resets no key. The error page lists the rejected values and the keys whose `IsInterfaced` is off.
- The KLN 90B's extra anchor `changing-keys-at-run-time` is not carried over: it serves old links.
- The entry of `Input.FuelComputer.FullFuel` says "without the key", because an empty element is rejected although the Default line reads "empty".
- Comments: kln90b#617 at `Input.AltimeterInterfaced` and at the `Altitude Fail` entry of Troubleshooting; kln90b#619 at `FOBTransmitted` and
  `FuelUsedTransmitted`. The sample's comment on `AltimeterInterfaced` ("Irrelevant when Airdata.IsInterfaced is true") contradicts the entry
  until #617 is fixed; the sample is shown unedited.
- kln90b#630 at `Input.BusVoltageSimVar`; kln90b#629 at `L:KLN90B_ElectricitySimVarIndex` on the Variables page of both sites (both filed 2026-12-27).

## Controls (`developers/controls`), as written

`##` groups Power, Buttons, Knobs, GPS APR switch, Keyboard mode; a section per generated event (`#hkln90b_msg_push`). The OBS and the NRST button stand under the
events they take, `#hkln90b_leftlargeknob_left` and `#hkln90b_leftlargeknob_right`, and the page does not explain the names.

## Variables (`developers/variables`), as written

LVars (`#lvars`), with one sentence on `LVarPrefix`, then a section per LVar (`#lkln90b_hsi_tf_flags`); GPS SimVars (`#gps-simvars`); K events
(`#k-events`); SimVars the unit reads (`#simvars-the-unit-reads`).

## Changes for both units

- **SimVars never read** are left out of "SimVars the unit reads": `NEVER_READ` in `src/lib/developerNames.ts` of each site, with the reason.
  `GROUND VELOCITY` on both sites, `PLANE ALT ABOVE GROUND` on the KLN 89 only (the KLN 90B reads it during a failure). After a pin move
  the reasons are checked again: the build stops only when a name leaves the list.
- **`DirectToKey`** is in `shared/site/components/`; each site has a wrapper of the same name.

## Notes

- Planned links into the pilot's manual: `operation/messages/#reading-the-messages`, `operation/modes-of-operation/#obs-mode`, `pages/alt/`,
  `operation/nearest/`, `operation/direct-to/`, `operation/approaches/#arming-the-approach`, `unit/controls-and-display/#scanning`,
  `unit/keyboard-mode/#switching-keyboard-mode-on-and-off-with-hardware`. The packages of these pages keep the anchors or change the links.
- Nothing was tried in the simulator.
