# shared

Code that both manual sites use: the KLN 90B site in `kln90b/` and the KLN 89 site in `kln89/`. Each site keeps its
own Astro project, lockfile, generator and submodule, and imports what lies here by path.

- `site/` holds the parts of a site that know neither the unit nor its display: the theme without its colors, the help
  window (popover), `Callout`, `Field`, `SiteTitle`, the frame of the footer, and the script and style of the tooltip
  of `Term`. A site imports them through the alias `@shared/…`, which its `tsconfig.json` maps to `../shared/site/…`;
  its Astro config lists the theme and the `SiteTitle` override by relative path and lets Vite serve files from the
  folder above the site.

## The rules

- Shared code imports nothing from `kln90b/`, `kln89/` or `vendor/`.
- It names no unit and knows no size of a screen. What differs between the units comes in as an argument: a site's
  colors are its own `src/styles/colors.css`, its glossary stays in its `Term.astro`, and the text of its license line
  in its `Footer.astro`.
- Code moves here when both sites use it, not in advance.
- A copy in the second site, changed there, is a legitimate choice when two modules are only similar.

## Tests

The tests of shared code run under both sites' `npm run screens:test`, so the same code is tested with the Vitest of
each submodule.
