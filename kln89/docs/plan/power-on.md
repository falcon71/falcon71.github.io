# Package power-on (3)

Power-on and initialization. Needs controls. Researcher and writer: Sonnet. Reviewer: Opus.
`kln90b/docs/plan/power-on.md` says how the KLN 90B's page is built.

## Power-on and initialization (`unit/power-on`)

Made from `kln90b/src/content/docs/unit/power-on.mdx`. Largely written anew inside the KLN 90B page's sections: the
sequence has other pages.

- The sections and anchors of the KLN 90B page stay where the thing exists: turning the unit on, an aircraft loaded
  with the engine running, the pages after the self test, the first pages, initializing the position and the time,
  what the unit keeps while it is off.
- The pages of the sequence (`vendor/kln89/kln89/src/pages/PowerOnPage.tsx`, `StartupTiming.ts`, `vendor/kln89/kln89/src/pages/startup/`): the
  Self Test page with its barometer field and its tones, a page of its own for the date, the time and the position,
  the page of a unit installed for visual flight only, the Database page, the page for the fuel on board with a
  fuel computer that does not send it. Each gets its section, named for what the pilot sees, and its screen.
- The KLN 90B page's sections for pages the KLN 89 does not have go.
- The start with the engine running and what the unit restores: `vendor/kln89/kln89/src/KLN89BCore.ts`,
  `vendor/kln89/kln89/src/pages/PageManager.ts`. What it keeps over a power-off and what it forgets:
  `vendor/kln89/kln89/src/data/VolatileMemory.ts`, `vendor/kln89/kln89/src/settings/`.
- A failed self test exists without failures (a start whose restore hangs); whether a pilot ever meets it decides
  whether it gets a section (style guide, section 8).
- Owned elsewhere, one sentence and the link: the baro setting and the tones of the approval (Airspace and altitude
  alerting), the fuel on board (OTH chapter), the first character of an entry (Waypoints and the database), the
  receiver (GPS reception and RAIM).

## Screens

Planned by the session. The generator settles every boot until the first fix; a state before that is staged as the
KLN 90B's screens stage it (`kln90b/docs/manual-plan.md`, "Site and generator notes").

## Notes from other packages

- From dev-tooling: a unit with an air data computer and without an encoding altimeter shows `No Altitude Input` on the Self Test
  page and no baro field, although it has an altitude (kln90b#617); the paragraph carries the comment with the issue.

## Notes from dev-setup

- The screen `power-on/self-test` exists with its field explanations, made for the developer page Adding the unit to an aircraft. This package
  owns it from here on: check its terms against the official ones ("D-bar", "TO/FROM indicator"), take the glossary terms and the link to
  the baro setting back in, and keep the `kln90b#617` comment until the fix.
- The developer page links `/kln89/unit/power-on/#the-self-test-page`.

## Notes from controls

Paths are below `vendor/kln89/kln89/src/`; found by the research of the package controls (2026-12-27).

- The self test page: `Baro` is a field in front of `Ok?` (the outer knob counterclockwise), only with an altitude input (`pages/startup/SelfTestPage.tsx`).
- After the start the unit shows NAV 1, or APT 5 of the last active waypoint when that was an airport (`pages/PageManager.ts:132-150`).
- CRSR does nothing on the Data Base page and the VFR page (`DataBasePage.tsx:61`, `VfrPage.tsx:50`). On the Initialization page the cursor starts on `Ok?`; turned off and on again it stands on the date (`InitializationPage.tsx:162-164`).
- Initialization `WPT:` takes one ENT, without approval; `NoSuch` / `Wpt` stays until the next input (`InitializationPage.tsx:66-78`).
- A loss of aircraft power shorter than 1.5 s does not turn the unit off (`vendor/kln89/klncore/src/PowerSupply.ts:26,71-109`).
- During the start-up pages MSG, OBS, ALT, NRST, Direct To and CLR do nothing (`pages/MainPage.tsx:554-609`).
- At power-off the pulled inner knob stays pulled, and the choices made with CLR go back to their first (`VolatileMemory.ts:210-257`); kept are the choice in the status column of NAV 4 and that of CAL 1 and CAL 2.
