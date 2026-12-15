# Package dev-outputs (D4)

CDI/HSI; RMI; Autopilot; External annunciators. Topic pages, each self-sufficient; CDI/HSI becomes the example of
its kind once approved. Written by one writer (Sonnet) from the survey, without a separate researcher; reviewed in two
passes, facts (Opus) and cuts (Opus).

## As written (2026-12-15)

No page shows a screen: each gives its Self Test values in a section of its own (`#self-test`) and links
`/kln90b/developers/adding-the-unit/#testing-the-integration`, which shows the page. No page has a troubleshooting
section: the cuts review found that every line repeated the body.

- **CDI/HSI** (`developers/cdi-hsi`): Deviation and flags (`#deviation-and-flags`, one table,
  `L:KLN90B_IntegrityWarn` included), Course (`#course`), Course input and output (`#course-input-and-output`:
  `Input.ObsSource`, `Output.ObsTarget`, `GPS DRIVES NAV1`), Self Test, Version history.
- **RMI** (`developers/rmi`): the LVar, the caution about `GPS WP BEARING`, `Output.RmiInstalled`, Self Test, Version
  history.
- **Autopilot** (`developers/autopilot`): Follow the needle (`#follow-the-needle`), Roll steering (`#roll-steering`,
  opened by the heading input), Default autopilot (`#default-autopilot`), Self Test, Version history.
- **External annunciators** (`developers/external-annunciators`): Annunciators (`#annunciators`), Switches
  (`#switches`, with the `panel.xml` fragment and the caution that key and binding of the GPS CRS switch belong
  together), Self Test, Version history.

**Wording:** an output is 0 "while navigation is flagged: without an active waypoint, without a valid fix, or when
integrity is lost on an active approach". An output that the key does not gate is "always written, regardless of
`Output.WriteGPSSimVars`".

Filed: kln90b#604 (the Self Test course in OBS mode), commented on CDI/HSI.

## Decisions

- A `panel.xml` fragment carries the sample's `<Name>KLN90B</Name>` line, because an `<Instrument>` without it is
  ignored without an error.
- The wiki's `L:HSI CDI...` and `L:HSI TF FLAGS` are left out: the code never names them.
- Default autopilot: the page says only that it follows the GPS SimVars the unit writes. Which of them it reads is
  behavior of the simulator that the code cannot show.
- `GPS IS ACTIVE FLIGHT PLAN` always equals `GPS IS ACTIVE WAY POINT` and is on no topic page.

## Changes to earlier pages

- Variables: the zero conditions of the four navigation LVars use the wording above; the 2.3.0 history gained the roll
  command's range and its 0 without a valid fix, the waypoint alert in OBS mode, the overshoot of `GPS WP CROSS TRK`
  and the value of `GPS CDI SCALING` at power loss.
- panel.xml, Troubleshooting: the external switch is bound to `K:GPS_OBS`; MOD 2 ignores ENT as well.
- Adding the unit: the Self Test step links RMI too.
