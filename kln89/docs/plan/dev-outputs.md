# Package dev-outputs (D4)

CDI/HSI; RMI; Autopilot; External annunciators. Written 2026-12-27 from the KLN 90B's pages of the same names and the code at the pin
b123f9fa, by one writer without a separate researcher; reviewed in two passes, facts and cuts. No role read a real manual. Approved by
the maintainer 2026-12-27.

## As written

No page has a version history or a troubleshooting section. Each gives its Self Test values (`#self-test`) and links
`/kln89/developers/adding-the-unit/#testing-the-integration`.

- **CDI/HSI** (`developers/cdi-hsi`): Deviation and flags (`#deviation-and-flags`), Course (`#course`, which says that the unit does not move
  the course pointer), Course input (`#course-input`), Self Test.
- **RMI** (`developers/rmi`): the LVar, the caution about `GPS WP BEARING`, Self Test.
- **Autopilot** (`developers/autopilot`): the opening sentences, with the reason why there is no roll steering; Follow the needle
  (`#follow-the-needle`); Default autopilot
  (`#default-autopilot`); Flight control system (`#flight-control-system`, with what the LVar can be used for); Self Test.
- **External annunciators** (`developers/external-annunciators`): Annunciators (`#annunciators`, the altitude alert included), Switches
  (`#switches`), Self Test.

## Decisions

- **`Input.ObsSource` `0` for an indicator without a course knob** is on CDI/HSI only: while the unit reads a course, its own mode annunciation is
  read-only, and there is no `Output.ObsTarget` that would keep it working as on the KLN 90B.
- **No `panel.xml` fragment** on External annunciators: no key says which switch or annunciator is installed.
- **The Self Test course carries no mark of a pin difference** (kln90b issue 604): OBS mode cannot be reached on the KLN 89's Self Test page, so
  the missing "In leg mode" is a unit difference.
- "For a mechanical CDI or HSI" is not carried over: it told the row from that of the digital output, which the KLN 89 does not have.
- That `K:GPS_OBS` is undone within a second holds only while `Output.WriteGPSSimVars` is `true`. The pages say that the event does not change
  the course mode, which is always true.

- **Feedback of the maintainer (2026-12-27), applied to both sites:** NM behind the meters; Follow the needle says when the cross track is 0; no
  advice on what an autopilot does while navigation is flagged; the default autopilot behaves roughly like roll steering, which on the KLN 89 is
  fictional. The last statement is the maintainer's, not the code's.

## Changes to earlier pages

- Differences: the links of Course output (`#course`) and Flight control output (`#flight-control-system`); the row LEG/OBS switch no longer
  says that the unit overrides the switch.

## Notes

- kln90b#632 at the paragraph on OBS and LEG of External annunciators (filed 2026-12-27).
- Nothing was tried in the simulator.
