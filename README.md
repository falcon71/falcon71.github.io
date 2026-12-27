# falcon71.github.io

GitHub Pages site of falcon71. The KLN 90B manual lives in [`kln90b/`](kln90b/) and is published at
https://falcon71.github.io/kln90b/. The KLN 89 manual lives in [`kln89/`](kln89/). The KLN 89 is not released yet:
its site holds a home page, which says so, the pages for aircraft developers, and the chapters of the manual, whose
pages are being written. It is published without a link from anywhere and tells search engines not to index it.

## Structure

| Path                           | What it is                                                         |
| ------------------------------ | ------------------------------------------------------------------ |
| `index.html`                   | The site root; forwards to the KLN 90B manual                      |
| `kln90b/`                      | The KLN 90B manual: an [Astro](https://astro.build) site with [Starlight](https://starlight.astro.build), its screen generator and its screens |
| `kln90b/src/content/docs/`     | The pages, one Markdown/MDX file each                              |
| `kln90b/src/components/`       | Screen (`KlnScreen`), tooltip (`Term`), knob demo, drawings        |
| `kln90b/src/data/glossary.ts`  | Every explained term; tooltips and the glossary page read it       |
| `kln89/`                       | The KLN 89 manual, an Astro site of its own like `kln90b/`, with its own screen generator and screens; unreleased |
| `shared/`                      | Code both sites use, imported by path; its rules are in `shared/README.md` |
| `vendor/kln90b`                | Git submodule: the kln90b repository on its branch `main`, pinned to a commit; the KLN 90B screens are generated from it |
| `vendor/kln89`                 | Git submodule: the same repository on its branch `kln89`, pinned to a commit; the KLN 89 screens are generated from it |
| `docs/`                        | The style guides and the coordinator's prompt, which hold for both manuals, and the house rules of the KLN 89 manual |
| `.github/workflows/pages.yml`  | Builds both manuals and deploys the site                           |

Each site has its own `package.json` and lockfile and is built on its own. Neither build needs a submodule; only the
screen generators do.

How the manual is written, and who may read which sources, is in the [style guide](docs/style-guide.md).

## Working on a manual locally

Needs Node.js 22.22 or newer. The commands are the same for both sites; run them in the site's folder, `kln90b/` or
`kln89/`.

```bash
cd kln90b          # or kln89
npm install
npm run dev        # live preview at http://localhost:4321/kln90b/ (or /kln89/), reloads on every save
```

Search only works on a built site:

```bash
npm run build
npm run preview    # the built site at http://localhost:4321/kln90b/ (or /kln89/)
```

The screen generators need the submodule of their site with its dependencies; each generator's README says how to set
it up ([`kln90b/generator/README.md`](kln90b/generator/README.md), [`kln89/generator/README.md`](kln89/generator/README.md)).
In short, from the repository root:

```bash
git submodule update --init
npm ci --prefix vendor/kln90b      # for the KLN 90B generator
npm ci --prefix vendor/kln89       # for the KLN 89 generator
```

## Publishing

Pushing to `main` runs the workflow, which builds both manuals, each with `npm ci` and `npm run build` in its folder,
and deploys `index.html` with the sites below it. The KLN 89 site is part of every deployment but stays unlinked:
neither `index.html` nor the KLN 90B site names it, and its pages carry `noindex`. When the unit is released, removing
that tag and adding a link is a change of its own.

At the root the workflow also deploys `robots.txt`, which names the KLN 90B sitemap for search engines, and
`googlea4b73bbbd9d3136e.html`, the file by which Google Search Console verifies the ownership of the site; deleting
it revokes that verification. When the KLN 89 unit is released, its sitemap joins the KLN 90B one in `robots.txt`.

The download buttons of the KLN 90B home page link the newest full release of each major version, which the build
reads from the GitHub API (`kln90b/src/lib/releases.ts`). For 2024 only tags with the prefix `kln90b_` count
(`kln90b_v2.3.0`), so that a release of the KLN 89 never gets the button; for 2020 the tags are still plain
(`v1.5.2`). After a kln90b release, rebuild the site so that the buttons follow: the push that moves the pin does it,
or run the workflow by hand. On CI a failed lookup fails the build; a local build without network links the buttons to
the releases page instead. In the repository settings, Pages → Build and deployment → Source must be set to "GitHub
Actions" once.

## Writing a screen

What follows holds for both sites; `<site>` is `kln90b` or `kln89`. What differs between the units (the areas of the
display, the maps, the defaults a screen starts with) is in each generator's README, under "Describing a screen".

A screen of the unit is generated from the simulated unit, and a page shows it by its id:

```mdx
<KlnScreen screen="pages/apt/apt-1-ksea" />
```

The folder `<site>/screens/<id>/` holds the description (`screen.ts`), the explanations of the fields (`fields.mdx`,
with `<Field id title>` and `<Term>` written without imports) and the generated files: `screen.txt`, and the SVG of a
map when the screen shows one. A folder with a `screen.ts` is a screen; any other folder is a package, which may hold
screens and further packages to any depth. Packages are optional, and the id is the path of the screen's folder below
`<site>/screens/` with `/` (`pages/apt/apt-1-ksea`), the same in `screen="..."`, in the figure's anchor
(`#screen-pages/apt/apt-1-ksea`) and in the error messages. A screen folder holds no other screen; the build fails on
one that does.

`npm run screens -- <id>` in the site's folder writes a screen, and the path of a package
(`npm run screens -- screens/pages/apt`) writes all screens in it. `npm run screens` without a filter also records the
submodule's commit of all screens in `<site>/screens/<site>-commit.txt`; a run with a filter refuses while that file
is missing or names another commit. The build fails, naming the screen and the command to run, when a page names a
screen that was never generated or when the explanations and the fields of the screen differ. `title="..."` replaces
the title of the generated file. Pointing at a field shows its explanation, a click or tap keeps it open, and
`#screen-<id>--<field>` links to it. A page name in an explanation becomes a link like anywhere else.

`rows="1"` or `rows="1-2"` shows only those consecutive rows of a generated screen, for text about a single line. Only
the fields on its rows are explained and listed; its figure is `#screen-<id>--rows-1-2` and a field
`#screen-<id>--rows-1-2--<field>`, so the same screen can also be shown whole on the page. Any other value, a row the
screen does not have and `rows` on a screen with a map fail the build. On the KLN 90B, rows 1 to 6 are the page and 7
is the status line (on a full page, 1 to 7 are its seven rows), and the excerpt keeps the side, the bezel and the
dashed boxes. On the KLN 89, rows 1 to 4 are the text rows, and the excerpt shows neither the page bar nor the names
of the page types.

A screen must not show an unread message unless it says so: the KLN 90B flashes `msg` on its status line, the KLN 89
its message prompt in the status column. The generator starts the unit at its last position, a step that raises a
message answers it, and a screen that is meant to show the message sets `keepMessages: true` ("Messages" in each
generator's README). Screens that share a state import it from `<site>/screens/shared/`, a folder without a
`screen.ts`, which the generator skips.

### Hand-built screens (KLN 90B)

A screen that is no state of the unit is written by hand: an illustration of a status line alone, say, or one that shows
nothing the unit would display. A page that a draft drew wrongly is generated in the nearest real state instead, not
written by hand. The knob demo of the quickstart is not a `<KlnScreen>` at all: each site has a
`KnobDemo.astro` that draws its own faceplate around the parts in `shared/`. The KLN 89 site has no hand-built
screens.

```mdx
<KlnScreen
	id="status-line-demo"
	title="The status line"
	status={`{page:NAV 1}`}
>
	<Field id="page" title="Page name">Explanation shown in the help window.</Field>
</KlnScreen>
```

- `{id:text}` marks a field, label and value together. `{id!:text}` shows it inverse, `{id~:text}` marks it as
  flashing on the unit. `<Field>` needs `import Field from '@shared/components/Field.astro'`.
- Pointing at a field shows its explanation; a click or tap keeps it open. `#screen-status-line-demo--page` links straight
  to it.
- With only `left` or only `right` the screen is cut in half, and `status` is just that side's page name. With both
  (or `full`) the whole screen is shown and `status` is the full 23-character status line.
- The build fails when a row is wider than the screen.

## Page links

Page names in the text of a manual ("NAV 1", "SET10", "the VOR page", "the APT pages") become links to the page
reference when the site is built (`shared/site/lib/pageLinks.ts`, which each site's `src/plugins/remarkPageLinks.ts`
gives its page tree, `src/data/pageTree.ts`). Not linked: the page the current section describes, a page already linked
since the last heading, and anything in headings, links and code. "The VOR page" links on the KLN 90B only, where that
page has no number; every page of the KLN 89 has one ("VOR 1", "the VOR pages"). On the KLN 90B, the full-screen pages
"Super NAV 1" and "Super NAV 5" are one link each, the whole name, to their own sections of the NAV chapter (a name
written across a line break counts; "super NAV 5" in lower case is no page name and stays plain text).
A name whose chapter does not exist yet stays plain text; a name whose heading does not exist yet links the chapter.
Either way the build prints a `[page links]` warning.

## License

The manuals and the site are released under [CC0 1.0 Universal](LICENSE). The KLN fonts
(`kln90b/src/assets/fonts/kln90b.ttf` and the four files in `kln89/src/assets/fonts/`) come from the
[kln90b project](https://github.com/falcon71/kln90b) and are licensed under the LGPL-3.0; their license texts are next
to them.
