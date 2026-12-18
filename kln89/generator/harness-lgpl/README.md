# Copied harness code (LGPL-3.0)

`builders.ts` is a copy of `klncore/testing/navdata/builders.ts` of the `kln89` branch of
https://github.com/falcon71/kln90b, the submodule `vendor/kln89`. It builds the facilities the simulated unit finds in
its navdata. The code is licensed under the LGPL-3.0, so it stays here with the license texts (`LICENSE.LGPL-3.0.txt`
and the GPL-3.0 it refers to), and the rest of this repository does not take on that license.

## What was changed

Modified 2026-12-18. Only these additions; nothing of the original was removed or changed in behavior, and without
the new options every builder returns what it returned before. They are the additions the KLN 90B's copy
(`kln90b/generator/harness-lgpl/`) has, applied to this original.

- A header comment naming the source file and the modification dates.
- `RunwayOptions` gained:
  - `designation`: the designation as published (`16L-34R`). It is stored without letters (`16-34`), the letters set
    `designatorCharPrimary` and `designatorCharSecondary`, and `heading` is the heading of the first named end and
    becomes `direction`. A designation that is no pair of ends (`H1`) is stored as is.
  - `lat` and `lon`: the position of the runway, by default the airport's.
  - `lit`: full-time lighting when true, none when false, unknown when absent.
- The exported `FrequencyOptions` (`name`, `type`, `mhz`) and the exported helper `frequency`, which turns one into a
  `FacilityFrequency` with `freqBCD16` computed from the frequency. The original already takes
  `frequencies?: FacilityFrequency[]` in `AirportOptions`; that option is unchanged, and `lib/navdata.ts` passes each
  frequency through `frequency`. Choosing which NASR frequencies become one, and their type, is the job of
  `lib/navdata.ts`, not of the copy.
- The helpers `PAIR`, `designator` and `bcd16`.
- `ndb` gained the option `airport`: the airport a terminal NDB belongs to, which becomes the airport of its ICAO.
  Without it the ICAO has no airport, as before. (`intersection` has the same option in the original.)

Compare the copy with the original in the pinned submodule to see the difference:
`diff vendor/kln89/klncore/testing/navdata/builders.ts kln89/generator/harness-lgpl/builders.ts` (add
`--strip-trailing-cr` where the checkout of the submodule has CRLF line endings). `.gitattributes` keeps this folder on
LF line endings, as the original is stored.

## Moving the pin

When the submodule pin moves, look at what changed upstream between the old and the new pin (the old pin is the
submodule pointer before the commit that moves it):
`git -C vendor/kln89 diff <old pin> <new pin> -- klncore/testing/navdata/builders.ts`. Comparing the copy with the new
upstream file would mix our changes with upstream's. If the file changed, copy the new original again and apply the
changes listed above to it, then add the date to the modification dates here and in the header of `builders.ts`. The
copy names no commit: the commit the screens were generated from is in `kln89/screens/kln89-commit.txt`.
